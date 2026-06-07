const express = require('express');
const router = express.Router();
const collecteController = require('../controllers/collecteController');
const authMiddleware = require('../middlewares/authMiddleware');

// Créer une demande de collecte pour un déchet (id dechet en param)
router.post(
   '/:id/demande',
   authMiddleware,
   collecteController.creerDemandeCollecte
);

// Récupérer mes demandes (demandeur)
router.get('/mine', authMiddleware, collecteController.getMesDemandes);

// Récupérer les demandes pour les déchets du vendeur connecté
router.get(
   '/pour-moi',
   authMiddleware,
   collecteController.getDemandesPourVendeur
);

// Mettre à jour le statut d'une demande (vendeur ou admin)
router.patch(
   '/:id/statut',
   authMiddleware,
   collecteController.updateStatutDemande
);

module.exports = router;
