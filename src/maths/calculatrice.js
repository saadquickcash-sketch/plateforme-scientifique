 document.addEventListener("DOMContentLoaded", () => {
    const ecran = document.getElementById('calc-display');
    const boutons = document.querySelectorAll('.calc-btn');
    const historique = document.getElementById('history-list');
    
    const modeStd = document.getElementById('mode-std');
    const modeSci = document.getElementById('mode-sci');
    const gridStd = document.getElementById('grid-std');
    const gridSci = document.getElementById('grid-sci');

    let isFinished = false;
    
    // --- GESTION DU MODE DEGRÉS / RADIANS ---
    window.isRadian = false; 
    const btnDegRad = document.getElementById('btn-deg-rad');
    if (btnDegRad) {
        btnDegRad.addEventListener('click', () => {
            window.isRadian = !window.isRadian;
            btnDegRad.innerText = window.isRadian ? "RAD" : "DEG";
        });
    }

    // --- BASCULE STANDARD / SCIENTIFIQUE ---
    modeStd.addEventListener('click', () => {
        modeStd.classList.add('active'); modeSci.classList.remove('active');
        gridStd.classList.add('active'); gridSci.classList.remove('active');
    });
    modeSci.addEventListener('click', () => {
        modeSci.classList.add('active'); modeStd.classList.remove('active');
        gridSci.classList.add('active'); gridStd.classList.remove('active');
    });

    // --- FONCTION AJOUT HISTORIQUE AVEC CROIX ---
    function ajouterHistorique(expression, resultat) {
        if (!historique) return;
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `
            <button class="hist-del-btn" onclick="this.parentElement.remove()" title="Effacer">×</button>
            <div class="hist-expr">${expression}</div>
            <div class="hist-res">${resultat}</div>
        `;
        historique.prepend(div);
    }

    // --- FONCTIONS MATHÉMATIQUES GLOBALES ---
    window.mathFact = function(n) {
        if (n < 0 || !Number.isInteger(n)) return NaN;
        if (n === 0 || n === 1) return 1;
        let res = 1; for (let i = 2; i <= n; i++) res *= i; return res;
    };
    
    window.mathSin = (x) => window.isRadian ? Math.sin(x) : Math.sin(x * Math.PI / 180);
    window.mathCos = (x) => window.isRadian ? Math.cos(x) : Math.cos(x * Math.PI / 180);
    window.mathTan = (x) => window.isRadian ? Math.tan(x) : Math.tan(x * Math.PI / 180);
    window.mathAsin = (x) => window.isRadian ? Math.asin(x) : Math.asin(x) * 180 / Math.PI;
    window.mathAcos = (x) => window.isRadian ? Math.acos(x) : Math.acos(x) * 180 / Math.PI;
    window.mathAtan = (x) => window.isRadian ? Math.atan(x) : Math.atan(x) * 180 / Math.PI;

    // --- MOTEUR D'ÉVALUATION ---
    function calculer(exprVisuelle) {
        if (!exprVisuelle || exprVisuelle === "0") return "";
        let expr = exprVisuelle.replace(/×/g, '*').replace(/÷/g, '/').replace(/,/g, '.')
                               .replace(/π/g, 'Math.PI').replace(/e/g, 'Math.E');

        expr = expr.replace(/asin\(/g, 'window.mathAsin(').replace(/acos\(/g, 'window.mathAcos(').replace(/atan\(/g, 'window.mathAtan(');
        expr = expr.replace(/sin\(/g, 'window.mathSin(').replace(/cos\(/g, 'window.mathCos(').replace(/tan\(/g, 'window.mathTan(');
        expr = expr.replace(/sinh\(/g, 'Math.sinh(').replace(/cosh\(/g, 'Math.cosh(').replace(/tanh\(/g, 'Math.tanh(');
        expr = expr.replace(/ln\(/g, 'Math.log(').replace(/log\(/g, 'Math.log10(').replace(/exp\(/g, 'Math.exp(');
        
        expr = expr.replace(/²√x\(/g, 'Math.sqrt(').replace(/²√x(\d+(\.\d+)?)/g, 'Math.sqrt($1)');
        expr = expr.replace(/\|([^|]+)\|/g, 'Math.abs($1)');
        expr = expr.replace(/(\d+(\.\d+)?)%/g, '($1/100)');
        expr = expr.replace(/ mod /g, '%');
        
        expr = expr.replace(/[\+\-\*\/\.]+$/, ''); 
        let open = (expr.match(/\(/g) || []).length;
        let close = (expr.match(/\)/g) || []).length;
        while (open > close) { expr += ')'; close++; }

        try {
            let res = Function('"use strict"; return (' + expr + ');')();
            if (!isFinite(res) || isNaN(res)) return "Erreur";
            if (!Number.isInteger(res)) res = parseFloat(res.toPrecision(12));
            return res.toString().replace('.', ',');
        } catch (err) { return "Erreur"; }
    }

    // --- LOGIQUE DES BOUTONS ---
    boutons.forEach(btn => {
        btn.addEventListener('click', () => {
            let val = btn.innerText.trim();
            if (val === 'DEG' || val === 'RAD') return; 

            let current = ecran.value;
            if (current === "Erreur") current = "";

            if (val === 'C' || val === 'CE') { 
                current = "0"; isFinished = false; 
            }
            else if (val === '⌫') { 
                current = current.length > 1 ? current.slice(0, -1) : "0"; isFinished = false; 
            }
            else if (val === '=') {
                if (current !== "" && current !== "0") {
                    let res = calculer(current);
                    if (res !== "Erreur") ajouterHistorique(`${current} =`, res);
                    current = res;
                    isFinished = true;
                }
            }
            else if (['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'ln', 'log', 'exp'].includes(val)) {
                current = (isFinished || current === "0" ? "" : current) + val + "(";
                isFinished = false;
            }
            else if (val === '²√x') { 
                current = (isFinished || current === "0" ? "" : current) + "²√x("; isFinished = false; 
            }
            else if (val === '1/x') {
                if (current !== "" && current !== "0") {
                    let res = calculer(`1/(${current})`);
                    ajouterHistorique(`1/(${current}) =`, res);
                    current = res; isFinished = true;
                }
            }
            else if (val === 'x²' || val === 'x³') {
                if (current !== "" && current !== "0") {
                    let pow = val === 'x²' ? 2 : 3;
                    let clean = calculer(current);
                    if (clean !== "Erreur") {
                        let res = calculer(`(${clean})**${pow}`);
                        ajouterHistorique(`(${current})^${pow} =`, res);
                        current = res; isFinished = true;
                    }
                }
            }
            else if (val === 'n!') {
                if (current !== "" && current !== "0") {
                    let clean = calculer(current);
                    if (clean !== "Erreur") {
                        let res = window.mathFact(parseFloat(clean.replace(',', '.')));
                        if (!isNaN(res)) {
                            ajouterHistorique(`fact(${current}) =`, res);
                            current = res.toString().replace('.', ','); isFinished = true;
                        } else current = "Erreur";
                    }
                }
            }
            else if (val === 'mod') { 
                current = (isFinished ? "" : current) + " mod "; isFinished = false; 
            }
            else if (val === '+/-') { 
                current = current.startsWith('-') ? current.substring(1) : '-' + current; 
            }
            else {
                if (isFinished) {
                    current = ['+', '-', '×', '÷', '%'].includes(val) ? current + val : val;
                    isFinished = false;
                } else {
                    current = current === "0" && !['+', '-', '×', '÷', ',', '%'].includes(val) ? val : current + val;
                }
            }
            ecran.value = current || "0";
        });
    });

    // --- SUPPORT DU CLAVIER PHYSIQUE ---
    document.addEventListener('keydown', (e) => {
        let key = e.key;
        
        // Mapping des touches
        if (key === '*') key = '×';
        if (key === '/') key = '÷';
        if (key === 'Enter') key = '=';
        if (key === 'Escape') key = 'C';
        if (key === 'Backspace') key = '⌫';
        if (key === '.') key = ',';

        // Trouver le bouton correspondant
        const btn = Array.from(boutons).find(b => b.innerText.trim() === key);
        
        if (btn) {
            e.preventDefault(); 
            btn.click(); 
            btn.classList.add('key-pressed');
            setTimeout(() => btn.classList.remove('key-pressed'), 100);
        }
    });
});