//
// Composant de navigation principal
// Permet de naviguer entre les grandes sections
// Auteur : Saad Bennis
//

document.getElementById('main-nav').innerHTML = `
    <a href="#" onclick="naviguer('accueil')">Accueil</a>
    <a href="#" onclick="naviguer('maths')">Mathématiques</a>
    <a href="#" onclick="naviguer('physique')">Physique</a>
`;

const pathLevelNav = window.location.pathname.includes('/src/') ? '../../' : './';
const currentPath = window.location.pathname;

// Vérifie quelle page est active pour colorer le bouton en orange
const isHome = currentPath.endsWith('index.html') || currentPath.endsWith('/');
const isMaths = currentPath.includes('/maths/');
const isPhys = currentPath.includes('/physique/');

const navHTML = `
    <nav class="main-nav">
        <a href="${pathLevelNav}index.html" class="main-nav-btn ${isHome ? 'active' : ''}">Accueil</a>
        <a href="${pathLevelNav}src/maths/maths.html" class="main-nav-btn ${isMaths ? 'active' : ''}">Maths Expert</a>
        <a href="${pathLevelNav}src/physique/physique.html" class="main-nav-btn ${isPhys ? 'active' : ''}">Labo Phys-Chimie</a>
    </nav>
`;

document.getElementById('nav-container').innerHTML = navHTML;