 // ================= INITIALISATION DU CANEVAS =================
const canvas = document.getElementById('graphCanvas');
const ctx = canvas.getContext('2d');
const tooltip = document.getElementById('tooltip');
const functionsListEl = document.getElementById('functions-list');

let width = canvas.width = canvas.parentElement.clientWidth;
let height = canvas.height = canvas.parentElement.clientHeight;

let scale = 50; // Pixels par unité (Zoom)
let offsetX = width / 2;
let offsetY = height / 2;

let functions = [];
let funcCounter = 0;
// Palette de couleurs lumineuses (Néon)
const colors = ['#f97316', '#22d3ee', '#4ade80', '#f43f5e', '#c084fc'];

let animationFrameId = null;

// Redimensionnement dynamique
window.addEventListener('resize', () => {
    width = canvas.width = canvas.parentElement.clientWidth;
    height = canvas.height = canvas.parentElement.clientHeight;
    triggerDraw(true);
});

// ================= GESTION DES FONCTIONS =================
window.addFunction = function() {
    funcCounter++;
    const color = colors[(funcCounter - 1) % colors.length];
    functions.push({ id: funcCounter, expr: '', color: color, progress: 0 });
    renderFunctionsList();
};

window.removeFunction = function(id) {
    functions = functions.filter(f => f.id !== id);
    renderFunctionsList();
    triggerDraw(true);
};

window.updateFunction = function(id, value) {
    const func = functions.find(f => f.id === id);
    if (func) {
        func.expr = value;
        func.progress = 0; // Réinitialise l'animation pour cette courbe
        triggerDraw(false);
    }
};

function renderFunctionsList() {
    functionsListEl.innerHTML = '';
    functions.forEach(f => {
        const div = document.createElement('div');
        div.className = 'func-item';
        div.innerHTML = `
            <div class="func-color-indicator" style="background: ${f.color}; color: ${f.color}"></div>
            <div class="func-content">
                <span class="func-prefix">f${f.id}(x,y)</span>
                <input type="text" class="func-input" data-id="${f.id}" value="${f.expr}" placeholder="...">
            </div>
            <button class="func-delete" onclick="removeFunction(${f.id})">✖</button>
        `;
        functionsListEl.appendChild(div);
    });

    document.querySelectorAll('.func-input').forEach(input => {
        input.addEventListener('input', (e) => {
            updateFunction(parseInt(e.target.getAttribute('data-id')), e.target.value);
        });
    });
}

// ================= CLAVIER VIRTUEL GEOGEBRA =================
let activeInput = null;

document.addEventListener('focusin', function(e) {
    if (e.target && e.target.classList.contains('func-input')) {
        activeInput = e.target;
    }
});

window.insert = function(val) {
    if (!activeInput) {
        const inputs = document.querySelectorAll('.func-input');
        if (inputs.length > 0) activeInput = inputs[0];
        else return;
    }

    const start = activeInput.selectionStart;
    const text = activeInput.value;
    
    let insertText = val;
    let cursorOffset = val.length;

    if (val === '√') { insertText = "√()"; cursorOffset = 2; }
    else if (val === '|a|') { insertText = "||"; cursorOffset = 1; }
    else if (val === '()') { insertText = "()"; cursorOffset = 1; }
    else if (val === '²') { insertText = "²"; cursorOffset = 1; }
    else if (['sin', 'cos', 'tan', 'ln', 'log10'].includes(val)) {
        insertText = val + "()"; 
        cursorOffset = val.length + 1;
    }

    activeInput.value = text.substring(0, start) + insertText + text.substring(activeInput.selectionEnd);
    activeInput.selectionStart = activeInput.selectionEnd = start + cursorOffset;
    activeInput.focus();
    
    activeInput.dispatchEvent(new Event('input', { bubbles: true }));
};

window.backspace = function() {
    if (!activeInput) return;
    const start = activeInput.selectionStart;
    const text = activeInput.value;

    if (start > 0) {
        activeInput.value = text.substring(0, start - 1) + text.substring(activeInput.selectionEnd);
        activeInput.selectionStart = activeInput.selectionEnd = start - 1;
    }
    
    activeInput.focus();
    activeInput.dispatchEvent(new Event('input', { bubbles: true }));
};

// Traducteur de syntaxe
window.formatterEquationGeoGebra = function(expr) {
    if (!expr) return "";
    let e = expr.replace(/²/g, '^2');
    e = e.replace(/π/g, 'pi');
    e = e.replace(/√\(([^)]*)\)/g, 'sqrt($1)'); 
    e = e.replace(/\|([^|]+)\|/g, 'abs($1)');
    e = e.replace(/(\d)([a-zA-Z(])/g, '$1*$2');
    return e;
};

// ================= MOTEUR DE DESSIN & ANIMATION =================
function triggerDraw(immediate = false) {
    if (immediate) {
        functions.forEach(f => f.progress = 1);
    }
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    drawLoop();
}

function drawLoop() {
    let isAnimating = false;
    
    // Réinitialisation des ombres pour éviter de faire briller la grille
    ctx.shadowBlur = 0;
    ctx.clearRect(0, 0, width, height);
    drawGrid();
    drawAxes();

    functions.forEach(f => {
        if (f.progress === undefined) f.progress = 1;
        
        // Vitesse de l'animation (se trace de gauche à droite)
        if (f.progress < 1) {
            f.progress += 0.04; 
            if (f.progress > 1) f.progress = 1;
            isAnimating = true;
        }

        drawSingleCurve(f, f.progress);
    });

    if (isAnimating) {
        animationFrameId = requestAnimationFrame(drawLoop);
    }
}

function drawGrid() {
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 1;
    for (let x = offsetX % scale; x < width; x += scale) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = offsetY % scale; y < height; y += scale) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }
}

function drawAxes() {
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 2;
    ctx.fillStyle = '#888';
    ctx.font = '12px JetBrains Mono';

    if (offsetY >= 0 && offsetY <= height) {
        ctx.beginPath(); ctx.moveTo(0, offsetY); ctx.lineTo(width, offsetY); ctx.stroke();
        for (let x = offsetX % scale; x < width; x += scale) {
            let val = Math.round((x - offsetX) / scale);
            if (val !== 0) ctx.fillText(val, x - 5, offsetY + 15);
        }
    }

    if (offsetX >= 0 && offsetX <= width) {
        ctx.beginPath(); ctx.moveTo(offsetX, 0); ctx.lineTo(offsetX, height); ctx.stroke();
        for (let y = offsetY % scale; y < height; y += scale) {
            let val = Math.round((offsetY - y) / scale);
            if (val !== 0) ctx.fillText(val, offsetX + 5, y + 4);
        }
    }
}

function drawSingleCurve(f, progress) {
    let exprStr = f.expr.trim();
    if (!exprStr) return;
    
    let isImplicit = false;
    if (exprStr.includes('=')) {
        let parts = exprStr.split('=');
        exprStr = `(${parts[0]}) - (${parts[1]})`;
        isImplicit = true;
    } else if (exprStr.includes('y')) {
        isImplicit = true;
    }

    let formatted = formatterEquationGeoGebra(exprStr);
    let mathExpr;
    try {
        mathExpr = math.compile(formatted);
    } catch (e) { return; }

    // Style Lumineux (Néon)
    ctx.fillStyle = f.color;
    ctx.strokeStyle = f.color;
    ctx.lineWidth = 3;
    ctx.shadowBlur = 12; // Effet de lueur
    ctx.shadowColor = f.color;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (isImplicit) {
        // Moteur Implicite
        let step = 3;
        let cols = Math.ceil(width / step) + 1;
        let rows = Math.ceil(height / step) + 1;
        
        // Dessine seulement jusqu'à la progression actuelle
        let colsToDraw = Math.ceil(cols * progress);
        let values = new Float32Array(colsToDraw * rows);

        for (let i = 0; i < colsToDraw; i++) {
            let mathX = ((i * step) - offsetX) / scale;
            for (let j = 0; j < rows; j++) {
                let mathY = (offsetY - (j * step)) / scale;
                try {
                    values[i + j * colsToDraw] = mathExpr.evaluate({x: mathX, y: mathY, e: Math.E, pi: Math.PI});
                } catch(e) {
                    values[i + j * colsToDraw] = NaN;
                }
            }
        }

        ctx.beginPath();
        for (let i = 0; i < colsToDraw - 1; i++) {
            for (let j = 0; j < rows - 1; j++) {
                let v1 = values[i + j * colsToDraw];
                let v2 = values[(i + 1) + j * colsToDraw];
                let v3 = values[i + (j + 1) * colsToDraw];
                let v4 = values[(i + 1) + (j + 1) * colsToDraw];

                if (isNaN(v1) || isNaN(v2) || isNaN(v3) || isNaN(v4)) continue;

                let max = Math.max(v1, v2, v3, v4);
                let min = Math.min(v1, v2, v3, v4);

                if (max >= 0 && min <= 0) {
                    ctx.rect(i * step, j * step, step, step);
                }
            }
        }
        ctx.fill();
        
    } else {
        // Moteur Explicite y = f(x)
        ctx.beginPath();
        let isDrawing = false;
        let maxPx = width * progress;
        
        for (let px = 0; px <= maxPx; px++) {
            let mathX = (px - offsetX) / scale;
            try {
                let mathY = mathExpr.evaluate({ x: mathX, e: Math.E, pi: Math.PI });
                let py = offsetY - (mathY * scale);

                if (isFinite(py) && Math.abs(mathY) < 10000) { 
                    if (!isDrawing) { ctx.moveTo(px, py); isDrawing = true; } 
                    else { ctx.lineTo(px, py); }
                } else {
                    isDrawing = false;
                }
            } catch (e) {
                isDrawing = false;
            }
        }
        ctx.stroke();
    }
    
    ctx.shadowBlur = 0; // Réinitialise l'ombre pour la suite
}

// ================= INTERACTIVITÉ (SOURIS & ZOOM) =================
let isDragging = false;
let lastX, lastY;

canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.style.cursor = 'grabbing';
});

window.addEventListener('mouseup', () => {
    isDragging = false;
    canvas.style.cursor = 'crosshair';
});

window.addEventListener('mousemove', (e) => {
    if (isDragging) {
        offsetX += (e.clientX - lastX);
        offsetY += (e.clientY - lastY);
        lastX = e.clientX;
        lastY = e.clientY;
        triggerDraw(true); // Ne pas animer lors du déplacement
    } else if (e.target === canvas) {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const mathX = ((mouseX - offsetX) / scale).toFixed(2);
        const mathY = ((offsetY - mouseY) / scale).toFixed(2);
        
        tooltip.style.left = (mouseX + 15) + 'px';
        tooltip.style.top = (mouseY + 15) + 'px';
        tooltip.style.opacity = 1;
        tooltip.innerHTML = `(${mathX}; ${mathY})`;
    } else {
        tooltip.style.opacity = 0;
    }
});

canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const zoomIntensity = 0.1;
    const wheel = e.deltaY < 0 ? 1 : -1;
    const zoom = Math.exp(wheel * zoomIntensity);
    
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    offsetX = mouseX - (mouseX - offsetX) * zoom;
    offsetY = mouseY - (mouseY - offsetY) * zoom;
    scale *= zoom;
    
    triggerDraw(true); // Ne pas animer lors du zoom
});

// Lancement initial
addFunction();
triggerDraw(true);