//
// Script principal du site éducatif
// Gère le routage et le chargement dynamique des modules
// Auteur : Saad Bennis
//

// Fonction pour charger dynamiquement un module dans le contenu principal
function chargerModule(modulePath) {
    fetch(modulePath)
        .then(response => response.text())
        .then(html => {
            document.getElementById('main-content').innerHTML = html;
        });
}

// Gestion du routage simple (onglets)
function naviguer(onglet) {
    switch (onglet) {
        case 'maths':
            chargerModule('src/maths/maths.html');
            break;
        case 'physique':
            chargerModule('src/physique/physique.html');
            break;
        default:
            chargerModule('src/components/accueil.html');
    }
}

// Initialisation au chargement de la page
window.onload = function() {
    naviguer('accueil');
};
