const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');

module.exports = (io) => {
    const router = express.Router();
    const messageController = require('../controllers/messageController')(io);

    // Route pour envoyer un nouveau message
    router.post('/', authMiddleware, messageController.envoyerMessage);

    // Route pour récupérer l'historique des messages pour une conversation spécifique (entre deux utilisateurs pour une pièce donnée)
    router.get('/conversation/:otherUserId/:pieceId', authMiddleware, messageController.getConversationMessages);

    // Route pour lister toutes les conversations de l'utilisateur connecté
    router.get('/conversations', authMiddleware, messageController.listerConversations);

    // Route pour lister les messages reçus par l'utilisateur connecté
    router.get('/recus', authMiddleware, messageController.listerMessagesRecus);

    // Route pour lister les messages envoyés par l'utilisateur connecté
    router.get('/envoyes', authMiddleware, messageController.listerMessagesEnvoyes);

    // Route pour le formulaire de contact (pas directement lié à la messagerie en temps réel, mais existant dans le controller)
    router.post('/contact', messageController.contactMessage);

    return router;
};
