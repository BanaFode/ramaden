const mongoose = require("mongoose");

/**
 * @description Schéma Mongoose pour enregistrer les actions effectuées par les administrateurs.
 * Cela permet de tracer les modifications importantes sur les utilisateurs, les pièces, etc.
 */
const adminLogSchema = new mongoose.Schema(
   {
      admin: {
         type: mongoose.Schema.Types.ObjectId,
         ref: "User", // Référence au modèle User (l'administrateur qui a effectué l'action)
         required: true,
      },
      action: {
         type: String,
         required: true,
         // Description de l'action effectuée (ex : "Suppression utilisateur", "Validation pièce")
      },
      description: {
         type: String,
         // Description plus détaillée de l'action, par exemple "Mise à jour du statut de la pièce #123 de 'en attente' à 'validée'"
      },
      cible: {
         type: mongoose.Schema.Types.ObjectId,
         // L'ID de la ressource qui a été modifiée, supprimée ou ciblée par l'action. Peut être null si l'action n'est pas liée à une cible spécifique (ex: connexion admin)
      },
      typeCible: {
         type: String,
         required: true,
      },
      data: {
         type: Object, // Pour stocker des données supplémentaires comme oldValue, newValue, ou d'autres détails contextuels
         default: {},
      },
   },
   {
      timestamps: true, // Ajoute automatiquement les champs `createdAt` et `updatedAt`
   }
);

adminLogSchema.index({ admin: 1 });
adminLogSchema.index({ typeCible: 1 });
adminLogSchema.index({ createdAt: -1 });

// Exportation du modèle AdminLog basé sur le schéma défini
module.exports = mongoose.model("AdminLog", adminLogSchema);