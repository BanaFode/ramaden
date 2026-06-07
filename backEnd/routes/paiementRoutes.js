const express = require("express");
const router = express.Router();

const paiementController = require("../controllers/paiementController.js");
const optionalAuthMiddleware = require("../middlewares/optionalAuthMiddleware.js");
const authMiddleware = require("../middlewares/authMiddleware.js");

// Route POST pour initier un paiement pour une pièce spécifique. Requiert une authentification.
router.post("/", optionalAuthMiddleware, paiementController.initierPaiement);

// Route GET pour récupérer l'historique des paiements des pièces vendues par l'utilisateur connecté. Requiert une authentification.
router.get("/historique-vendeur", authMiddleware, paiementController.getHistoriquePaiementsVendeur);

// Exportation du routeur pour être utilisé par l'application Express principale
module.exports = router;