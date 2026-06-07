const mongoose = require('mongoose');

/**
 * @description Schéma Mongoose pour gérer les messages échangés entre utilisateurs
 * ou pour garder un historique des contacts effectués concernant une pièce.
 */
const messageSchema = new mongoose.Schema(
   {
      expediteur: {
         type: mongoose.Schema.Types.ObjectId,
         ref: 'User',
         required: false, // L'expéditeur peut être anonyme (null) si non connecté
         default: null,
      },
      destinataire: {
         type: mongoose.Schema.Types.ObjectId,
         ref: 'User',
         required: true, // Le destinataire est toujours un utilisateur enregistré
      },
      // Référence historique nommée `piece` — elle pointe désormais vers `Dechet`
      piece: {
         type: mongoose.Schema.Types.ObjectId,
         ref: 'Dechet',
         required: true, // Le message est toujours lié à un déchet spécifique
      },
      message: {
         type: String,
         required: true,
         trim: true, // Supprime les espaces blancs au début et à la fin
      },
      date: {
         type: Date,
         default: Date.now, // Date de création du message (par défaut, la date actuelle)
      },
   },
   {
      timestamps: true, // Ajoute automatiquement les champs `createdAt` et `updatedAt`
   }
);

// Exportation du modèle Message basé sur le schéma défini
module.exports = mongoose.model('Message', messageSchema);
