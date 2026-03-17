//
// Composant d'en-tête (header)
// Affiche le nom et le logo de l'école
// Auteur : Saad Bennis
//

document.getElementById('main-header').innerHTML = `
    <div style="display: flex; align-items: center;">
        <!-- Remplacer 'logo.png' par le vrai logo de l'école -->
        <img src="src/assets/logo.png" alt="Logo Fès City" class="logo" />
        <h1 style="margin: 0; font-size: 2em;">Saad Bennis</h1>
    </div>
`;

// Détermine le chemin correct vers le logo selon l'endroit où l'on se trouve
const pathLevel = window.location.pathname.includes('/src/') ? '../../' : './';

const headerHTML = `
    <header class="global-header">
        <div class="header-left">
            <img src="${pathLevel}fes city logo.png" alt="Logo Fès City" class="school-logo">
            <span class="school-name">École Fès City</span>
        </div>
        <h1>SAAD <span class="text-accent">BENNIS</span></h1>
    </header>
`;

document.getElementById('header-container').innerHTML = headerHTML;