 // ================= MOTEUR MATHÉMATIQUE EXACT =================

function renderMath(elementId) {
    const el = document.getElementById(elementId);
    if (el && window.renderMathInElement) {
        renderMathInElement(el, {
            delimiters: [
                {left: "$$", right: "$$", display: true},
                {left: "$", right: "$", display: false}
            ]
        });
    }
}

function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { let t = b; b = a % b; a = t; }
    return a;
}
function gcd3(a, b, c) { return gcd(a, gcd(b, c)); }

function formatFraction(num, den) {
    if (den === 0) return "Indéfini";
    if (num === 0) return "0";
    let sign = (num < 0) ^ (den < 0) ? "-" : "";
    num = Math.abs(num); den = Math.abs(den);
    let g = gcd(num, den);
    num /= g; den /= g;
    if (den === 1) return `${sign}${num}`;
    return `${sign}\\frac{${num}}{${den}}`;
}

function simplifyRadical(n) {
    let coef = 1, rad = n;
    for (let i = 2; i * i <= rad; i++) {
        while (rad % (i * i) === 0) { coef *= i; rad /= (i * i); }
    }
    return { coef, rad };
}

function getExactRoot(minus_b, delta, two_a, isPlus) {
    if (delta === 0) return formatFraction(minus_b, two_a);

    let { coef, rad } = simplifyRadical(delta);

    if (rad === 1) { 
        let num = isPlus ? minus_b + coef : minus_b - coef;
        return formatFraction(num, two_a);
    }

    let g = gcd3(minus_b, coef, two_a);
    let b_s = minus_b / g;
    let c_s = coef / g;
    let d_s = two_a / g;

    if (d_s < 0) { b_s = -b_s; c_s = -c_s; d_s = -d_s; isPlus = !isPlus; }

    let op = isPlus ? "+" : "-";
    let radStr = c_s === 1 ? `\\sqrt{${rad}}` : `${c_s}\\sqrt{${rad}}`;
    let numStr = b_s === 0 ? (isPlus ? radStr : `-${radStr}`) : `${b_s} ${op} ${radStr}`;

    if (d_s === 1) return numStr;
    return `\\frac{${numStr}}{${d_s}}`;
}

function formatFactor(exactStr) {
    if (/^-?\d+$/.test(exactStr)) { 
        let val = parseInt(exactStr);
        if (val === 0) return "x";
        return val > 0 ? `(x - ${val})` : `(x + ${Math.abs(val)})`;
    }
    if (exactStr.startsWith("-") && !exactStr.includes("\\frac")) {
        return `\\left(x + ${exactStr.substring(1)}\\right)`;
    }
    if (exactStr.startsWith("-\\frac")) {
        return `\\left(x + ${exactStr.substring(1)}\\right)`;
    }
    return `\\left(x - ${exactStr}\\right)`;
}

// Générateur robuste d'affichage de polynôme
function polyToStr(a, b, c, d) {
    let terms = [];
    if (a !== 0) terms.push(a === 1 ? "x^3" : a === -1 ? "-x^3" : a + "x^3");
    if (b !== 0) terms.push(b === 1 ? "x^2" : b === -1 ? "-x^2" : b + "x^2");
    if (c !== 0) terms.push(c === 1 ? "x" : c === -1 ? "-x" : c + "x");
    if (d !== 0) terms.push(d.toString());
    
    if (terms.length === 0) return "0";
    
    let str = terms[0];
    for (let i = 1; i < terms.length; i++) {
        if (terms[i].startsWith("-")) str += " - " + terms[i].substring(1);
        else str += " + " + terms[i];
    }
    return str;
}

// ================= 1. EQUATIONS DU 2ND DEGRÉ =================

function solveQuad() {
    let valA = document.getElementById('q-a').value;
    let valB = document.getElementById('q-b').value;
    let valC = document.getElementById('q-c').value;
    let box = document.getElementById('res-quad');

    if (valA === "" || valB === "" || valC === "") {
        box.innerHTML = "<span class='error-text'>Veuillez remplir (a, b, c). Mettez 0 si besoin.</span>";
        return;
    }

    let a = parseFloat(valA), b = parseFloat(valB), c = parseFloat(valC);
    if (a === 0) { box.innerHTML = "<span class='error-text'>Si a=0, ce n'est pas une équation du second degré.</span>"; return; }

    let delta = (b * b) - (4 * a * c);
    let steps = `Calcul du discriminant :<br> $ \\Delta = b^2 - 4ac $<br> $ \\Delta = (${b})^2 - 4(${a})(${c}) = ${delta} $<br><br>`;

    if (delta > 0) {
        let x1 = getExactRoot(-b, delta, 2*a, false);
        let x2 = getExactRoot(-b, delta, 2*a, true);
        
        steps += `Puisque $ \\Delta > 0 $, l'équation admet deux solutions réelles distinctes :<br><br>`;
        steps += ` $ x_1 = \\frac{-b - \\sqrt{\\Delta}}{2a} = ${x1} $<br><br>`;
        steps += ` $ x_2 = \\frac{-b + \\sqrt{\\Delta}}{2a} = ${x2} $<br><br>`;
        steps += ` $ S = \\left\\{ ${x1} ; ${x2} \\right\\} $`;
    } else if (delta === 0) {
        let x0 = getExactRoot(-b, 0, 2*a, true);
        steps += `Puisque $ \\Delta = 0 $, l'équation admet une solution réelle double :<br><br>`;
        steps += ` $ x_0 = \\frac{-b}{2a} = ${x0} $<br><br>`;
        steps += ` $ S = \\left\\{ ${x0} \\right\\} $`;
    } else {
        steps += `Puisque $ \\Delta < 0 $, l'équation n'admet aucune solution dans $ \\mathbb{R} $.<br><br>`;
        steps += ` $ S = \\emptyset $`;
    }
    box.innerHTML = steps;
    renderMath('res-quad');
}

// ================= 2. SYSTÈME LINÉAIRE =================

function solveSystem() {
    let valA1 = document.getElementById('s1a').value, valB1 = document.getElementById('s1b').value, valC1 = document.getElementById('s1c').value;
    let valA2 = document.getElementById('s2a').value, valB2 = document.getElementById('s2b').value, valC2 = document.getElementById('s2c').value;
    let box = document.getElementById('res-sys');

    if (valA1 === "" || valB1 === "" || valC1 === "" || valA2 === "" || valB2 === "" || valC2 === "") {
        box.innerHTML = "<span class='error-text'>Veuillez remplir tous les champs.</span>"; return;
    }

    let a1 = parseFloat(valA1), b1 = parseFloat(valB1), c1 = parseFloat(valC1);
    let a2 = parseFloat(valA2), b2 = parseFloat(valB2), c2 = parseFloat(valC2);

    let D = (a1 * b2) - (b1 * a2);
    let Dx = (c1 * b2) - (b1 * c2);
    let Dy = (a1 * c2) - (c1 * a2);

    let steps = `Méthode de Cramer :<br> $ D = \\begin{vmatrix} ${a1} & ${b1} \\\\ ${a2} & ${b2} \\end{vmatrix} = (${a1} \\times ${b2}) - (${b1} \\times ${a2}) = ${D} $<br><br>`;

    if (D !== 0) {
        let x = formatFraction(Dx, D);
        let y = formatFraction(Dy, D);
        steps += `Puisque $ D \\ne 0 $, le système admet un couple solution unique :<br><br>`;
        steps += ` $ D_x = \\begin{vmatrix} ${c1} & ${b1} \\\\ ${c2} & ${b2} \\end{vmatrix} = ${Dx} \\implies x = \\frac{D_x}{D} = ${x} $<br><br>`;
        steps += ` $ D_y = \\begin{vmatrix} ${a1} & ${c1} \\\\ ${a2} & ${c2} \\end{vmatrix} = ${Dy} \\implies y = \\frac{D_y}{D} = ${y} $<br><br>`;
        steps += ` $ S = \\left\\{ \\left( ${x} ; ${y} \\right) \\right\\} $`;
    } else {
        if (Dx === 0 && Dy === 0) steps += `<span class="error-text">D = 0 et Dx = Dy = 0. Infinité de solutions (Droites confondues).</span>`;
        else steps += `<span class="error-text">D = 0 mais Dx ou Dy ≠ 0. Le système est impossible (S = Ø).</span>`;
    }
    box.innerHTML = steps;
    renderMath('res-sys');
}

// ================= 3. ARITHMÉTIQUE DANS N =================

function checkPrimality() {
    let valN = document.getElementById('prim-in').value;
    let box = document.getElementById('res-prim');
    if (valN === "") { box.innerHTML = "Entrez un nombre."; return; }
    
    let n = Math.abs(parseInt(valN));
    if (n < 2) { box.innerHTML = "Entrez un entier naturel N ≥ 2."; return; }

    let limit = Math.floor(Math.sqrt(n));
    let steps = `Pour vérifier si $ ${n} $ est premier, on cherche ses diviseurs premiers jusqu'à $ \\sqrt{${n}} \\approx ${limit} $.<br><br>`;
    
    let isPrime = true; let divisor = null;
    for (let i = 2; i <= limit; i++) {
        if (n % i === 0) { isPrime = false; divisor = i; break; }
    }

    if (isPrime) {
        steps += `Aucun diviseur trouvé entre 2 et ${limit}.<br><br>Conclusion : <span class="success-text" style="font-size: 1.2rem;">${n} est un nombre premier.</span>`;
    } else {
        steps += `<span class="error-text">${n} est divisible par ${divisor}</span> ($ ${n} = ${divisor} \\times ${n/divisor} $).<br><br>Conclusion : <span class="error-text" style="font-size: 1.2rem;">${n} n'est pas premier.</span>`;
    }
    box.innerHTML = steps;
    renderMath('res-prim');
}

function primeFactorization() {
    let valN = document.getElementById('decomp-in').value;
    let box = document.getElementById('res-decomp');
    if (valN === "") { box.innerHTML = "Entrez un nombre."; return; }

    let n = Math.abs(parseInt(valN));
    if (n < 2) { box.innerHTML = "Entrez un entier naturel N ≥ 2."; return; }

    let original = n, factors = {};
    for (let i = 2; i <= Math.sqrt(n); i++) {
        while (n % i === 0) { factors[i] = (factors[i] || 0) + 1; n /= i; }
    }
    if (n > 1) factors[n] = (factors[n] || 0) + 1;

    let keys = Object.keys(factors);
    if (keys.length === 1 && factors[keys[0]] === 1) {
        box.innerHTML = `$ ${original} $ est un nombre premier. Sa décomposition est $ ${original} = ${original} \\times 1 $.`;
    } else {
        let parts = keys.map(k => factors[k] > 1 ? `${k}^{${factors[k]}}` : k);
        box.innerHTML = `Théorème fondamental de l'arithmétique :<br><br><span style="font-size: 1.5rem; color: var(--emerald);">$ ${original} = ${parts.join(' \\times ')} $</span>`;
    }
    renderMath('res-decomp');
}

// ================= 4. FACTORISATION POLYNÔMES =================

function factorizePoly() {
    let valA = document.getElementById('f-a').value, valB = document.getElementById('f-b').value;
    let valC = document.getElementById('f-c').value, valD = document.getElementById('f-d').value;
    let box = document.getElementById('res-factor');

    if (valA === "" || valB === "" || valC === "" || valD === "") { box.innerHTML = "<span class='error-text'>Remplissez les 4 champs.</span>"; return; }

    let a = parseFloat(valA), b = parseFloat(valB), c = parseFloat(valC), d = parseFloat(valD);
    if (a === 0 && b === 0) { box.innerHTML = "<span class='error-text'>Entrez un polynôme de degré 2 ou 3.</span>"; return; }

    // DÉMONSTRATION DEGRÉ 2
    if (a === 0) {
        let delta = (c * c) - (4 * b * d); 
        let steps = `Polynôme du 2nd degré : $ P(x) = ${polyToStr(0, b, c, d)} $<br><br>`;
        steps += `Calcul du discriminant :<br>`;
        steps += `$ \\Delta = (${c})^2 - 4(${b})(${d}) = ${delta} $<br><br>`;
        
        if (delta > 0) {
            let x1 = getExactRoot(-c, delta, 2*b, false);
            let x2 = getExactRoot(-c, delta, 2*b, true);
            steps += `Deux racines réelles : $ x_1 = ${x1} $ et $ x_2 = ${x2} $<br><br>`;
            steps += `Forme factorisée $ a(x - x_1)(x - x_2) $ donne :<br><br>`;
            steps += `<span style="font-size:1.3rem; color:var(--emerald);">$ P(x) = ${b === 1 ? "" : b}${formatFactor(x1)}${formatFactor(x2)} $</span>`;
        } 
        else if (delta === 0) {
            let x0 = getExactRoot(-c, 0, 2*b, true);
            steps += `Une racine double : $ x_0 = ${x0} $<br><br>`;
            steps += `<span style="font-size:1.3rem; color:var(--emerald);">$ P(x) = ${b === 1 ? "" : b}${formatFactor(x0)}^2 $</span>`;
        } 
        else {
            steps += `<span class="error-text">$ \\Delta < 0 $. Le polynôme n'a pas de racines réelles et est irréductible dans $ \\mathbb{R} $.</span>`;
        }
        box.innerHTML = steps;
        renderMath('res-factor');
        return;
    }

    // DÉMONSTRATION DEGRÉ 3
    let steps = `Polynôme du 3ème degré : $ P(x) = ${polyToStr(a, b, c, d)} $<br><br>`;
    let root = null;
    for (let x = -5; x <= 5; x++) { if (a*x*x*x + b*x*x + c*x + d === 0) { root = x; break; } }

    if (root !== null) {
        steps += `<b>Étape 1 :</b> Recherche d'une racine évidente.<br> $ P(${root}) = 0 \\implies $ racine $ \\alpha = ${root} $.<br><br>`;

        let A = a, B = b + A * root, C = c + B * root; 
        steps += `<b>Étape 2 :</b> Division par $ ${formatFactor(root.toString())} $ (Méthode de Horner).<br>`;
        steps += `$ P(x) = ${formatFactor(root.toString())} \\left( ${polyToStr(0, A, B, C)} \\right) $<br><br>`;

        steps += `<b>Étape 3 :</b> Factorisation du reste.<br>`;
        let delta = B*B - 4*A*C;
        steps += `Calcul du discriminant pour le polynôme de degré 2 :<br>`;
        steps += `$ \\Delta = (${B})^2 - 4(${A})(${C}) = ${delta} $<br><br>`;

        if (delta > 0) {
            let x1 = getExactRoot(-B, delta, 2*A, false);
            let x2 = getExactRoot(-B, delta, 2*A, true);
            steps += `$ \\Delta > 0 $. Racines : $ x_1 = ${x1} $, $ x_2 = ${x2} $<br><br>`;
            steps += `Conclusion, forme totalement factorisée :<br><br>`;
            steps += `<span style="font-size:1.3rem; color:var(--emerald);">$ P(x) = ${A === 1 ? "" : A}${formatFactor(root.toString())}${formatFactor(x1)}${formatFactor(x2)} $</span>`;
        } else if (delta === 0) {
            let x0 = getExactRoot(-B, 0, 2*A, true);
            steps += `$ \\Delta = 0 $. Racine double : $ x_0 = ${x0} $<br><br>`;
            steps += `Conclusion, forme totalement factorisée :<br><br>`;
            steps += `<span style="font-size:1.3rem; color:var(--emerald);">$ P(x) = ${A === 1 ? "" : A}${formatFactor(root.toString())}${formatFactor(x0)}^2 $</span>`;
        } else {
            steps += `$ \\Delta < 0 $. Trinôme irréductible dans $ \\mathbb{R} $.<br><br>`;
            steps += `Conclusion, forme factorisée maximale :<br><br>`;
            steps += `<span style="font-size:1.3rem; color:var(--emerald);">$ P(x) = ${formatFactor(root.toString())}\\left(${polyToStr(0, A, B, C)}\\right) $</span>`;
        }
    } else {
        steps += `<span class="error-text">Aucune racine évidente trouvée. Factorisation complexe.</span>`;
    }
    box.innerHTML = steps;
    renderMath('res-factor');
}