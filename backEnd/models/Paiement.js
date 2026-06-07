const mongoose = require('mongoose');

/**
 * @description Schéma Mongoose pour enregistrer les transactions de paiement.
 */
const paiementSchema = new mongoose.Schema(
   {
      piece: {
         type: mongoose.Schema.Types.ObjectId,
         ref: 'Dechet', // Référence au déchet concerné par le paiement
         required: true,
      },
      acheteur: {
         type: mongoose.Schema.Types.ObjectId,
         ref: 'User', // Référence à l'utilisateur acheteur (si connecté)
         required: false, // Peut être null si l'acheteur n'est pas un utilisateur enregistré
      },
      acheteurNom: {
         type: String,
         required: true, // Nom de l'acheteur (requis même pour les non-utilisateurs)
      },
      acheteurNumero: {
         type: String,
         default: '', // Numéro de téléphone de l'acheteur
      },
      acheteurVille: {
         type: String,
         default: '', // Ville de l'acheteur
      },
      acheteurQuartier: {
         type: String,
         default: '', // Quartier de l'acheteur
      },
      montant: {
         type: Number,
         required: true, // Montant du paiement
      },
      statut: {
         type: String,
         enum: ['en_attente', 'réussi', 'échoué'], // Statut du paiement
         default: 'en_attente',
      },
   },
   { timestamps: true } // Ajoute automatiquement les champs `createdAt` et `updatedAt`
);

// Exportation du modèle Paiement basé sur le schéma défini
module.exports = mongoose.model('Paiement', paiementSchema);
