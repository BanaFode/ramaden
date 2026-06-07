// Proxy vers le contrôleur de déchets pour assurer compatibilité des routes existantes
// Ce fichier maintient la rétrocompatibilité avec les anciennes routes /pieces
// Tous les appels sont redirigés vers dechetController

const dechetController = require('./dechetController');

module.exports = {
   listesPieces: dechetController.listesDechets,
   detailPieces: dechetController.detailDechet,
   ajouterPieces: dechetController.ajouterDechet,
   modifierPieces: dechetController.modifierDechet,
   supprimerPieces: dechetController.supprimerDechet,
   getMesAnnonces: dechetController.getMesAnnonces,
   getCategories: dechetController.getCategories,
   getUserDechetStats: dechetController.getUserDechetStats,
};
