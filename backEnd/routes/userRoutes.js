const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController.js');
const authMiddleware = require('../middlewares/authMiddleware.js');
const roleMiddleware = require('../middlewares/roleMiddleware.js');
const validationMiddleware = require('../middlewares/validationMiddleware.js');
const { profileUpdateSchema } = require('../validations/schemas.js');

// Route GET pour récupérer le profil de l'utilisateur connecté. Requiert une authentification.
router.get('/profile', authMiddleware, userController.profilUser);

// Route PUT pour modifier les informations du profil de l'utilisateur connecté. Requiert une authentification.
router.put(
   '/profile',
   authMiddleware,
   validationMiddleware(profileUpdateSchema),
   userController.modifierProfilUser
);

// Route GET pour lister tous les déchets mis en vente par l'utilisateur connecté. Requiert une authentification.
// Ancienne route compatibility
router.get('/profile/pieces', authMiddleware, userController.mesDechets);
// Nouvelle route pour la ressource déchets
router.get('/profile/dechets', authMiddleware, userController.mesDechets);

// Nouvelle route DELETE pour supprimer un utilisateur par son ID. Requiert une authentification et le rôle 'admin'.
router.delete(
   '/:id',
   authMiddleware,
   roleMiddleware('admin'),
   userController.supprimerUser
);

// Exportation du routeur pour être utilisé par l'application Express principale
module.exports = router;
