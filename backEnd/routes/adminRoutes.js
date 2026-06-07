const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController.js');
const authMiddleware = require('../middlewares/authMiddleware.js');
const roleMiddleware = require('../middlewares/roleMiddleware.js'); // Import the new roleMiddleware

// Applique les middlewares d'authentification et d'administration à toutes les routes définies dans ce fichier.
// Cela signifie que seules les requêtes authentifiées et provenant d'un administrateur seront traitées.
router.use(authMiddleware); // Vérifie la validité du jeton JWT et attache l'utilisateur à `req.user`
router.use(roleMiddleware('admin')); // Ensure user has admin role

// Définition des routes spécifiques à l'administration

// Route GET pour récupérer la liste de tous les utilisateurs
router.get('/users', adminController.obtenirTousLesUtilisateurs);

// Route GET pour récupérer le premier administrateur
router.get('/users/first-admin', adminController.obtenirPremierAdmin);

// Route DELETE pour supprimer un utilisateur spécifique par son ID
router.delete('/users/:id', adminController.supprimerUtilisateurParAdmin);

// Route PUT pour mettre à jour les informations d'un utilisateur spécifique par son ID
router.put('/users/:id', adminController.mettreAJourUtilisateurParAdmin);

// Route GET pour lister tous les déchets (annonces) gérés par l'administrateur
router.get('/dechets', adminController.obtenirTousLesDechetAdmin);

// Route DELETE pour supprimer un déchet spécifique par son ID
router.delete('/dechets/:id', adminController.supprimerDechetParAdmin);

// Routes legacy pour compatibilité avec l'ancien concept de pièces
router.get('/pieces', adminController.obtenirTousLesDechetAdmin);
router.delete('/pieces/:id', adminController.supprimerDechetParAdmin); // Alias de /dechets/:id

// Route GET pour obtenir des statistiques globales sur l'application (utilisateurs, pièces, ventes, etc.)
router.get('/statistiques', adminController.obtenirStatistiquesGlobales);

// Route GET pour lister tous les paiements enregistrés dans le système
router.get('/paiements', adminController.obtenirTousLesPaiementsAdmin);

// Route PATCH pour gérer le statut d'un déchet (ex: valider, refuser) par son ID
router.patch('/dechets/:id/statut', adminController.gererStatutDechet);
// Route legacy pour compatibilité
router.patch('/pieces/:id/statut', adminController.gererStatutDechet);

// Route PATCH pour vérifier (activer) un compte utilisateur par son ID
router.patch('/users/:id/verify', adminController.verifierUtilisateur);

// Route PATCH pour annuler la vérification (désactiver) d'un compte utilisateur par son ID
router.patch(
   '/users/:id/unverify',
   adminController.annulerVerificationUtilisateur
);

// Route GET pour récupérer tous les logs d'administration
router.get('/logs', adminController.obtenirTousLesLogsAdmin);

// Exportation du routeur pour être utilisé par l'application Express principale
module.exports = router;
