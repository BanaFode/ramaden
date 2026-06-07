const express = require("express");
const router = express.Router();
const createUploadMiddleware = require('../middlewares/uploadMiddleware.js');
const validationMiddleware = require('../middlewares/validationMiddleware.js');
const { registerSchema, loginSchema } = require('../validations/schemas.js');

const authController = require("../controllers/authController.js");

// Route POST pour l'inscription d'un nouvel utilisateur
router.post('/register', createUploadMiddleware('user_documents').single('carteIdentite'), validationMiddleware(registerSchema), authController.inscriptionUser);

// Route POST pour la connexion d'un utilisateur existant
router.post("/login", validationMiddleware(loginSchema), authController.connexionUser);

// Route POST pour la demande de réinitialisation du mot de passe
router.post("/demande-reinitialisation-mdp", authController.demandeReinitialisationMdp);

// Route POST pour réinitialiser le mot de passe avec un jeton
router.post("/reinitialiser-mdp", authController.reinitialiserMdp);

// Exportation du routeur pour être utilisé par l'application Express principale
module.exports = router;