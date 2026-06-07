const mongoose = require('mongoose');

/**
 * Schéma Mongoose pour les déchets recyclables.
 * Cette collection remplace l'ancien modèle "Piece" dans l'application.
 */
const dechetSchema = new mongoose.Schema(
   {
      categorie: {
         type: String,
         required: [true, 'La catégorie est requise.'],
         enum: [
            'organique',
            'mixte',
            'plastique',
            'carton',
            'métal',
            'verre',
            'papier',
            'électronique',
            'batteries',
            'industriel',
         ],
         trim: true,
      },
      poids: {
         type: Number,
         required: [true, 'Le poids est requis.'],
         min: 0.1,
      },
      unite: {
         type: String,
         enum: ['kg', 'tonne'],
         default: 'kg',
      },
      prixParKilo: {
         type: Number,
         required: [true, 'Le prix par kilogramme est requis (0 si gratuit).'],
         min: 0,
      },
      disponibilite: {
         type: String,
         enum: ['immédiate', 'sur_rendez_vous'],
         default: 'immédiate',
      },
      typeRecyclage: {
         type: String,
         trim: true,
      },
      description: {
         type: String,
         trim: true,
         default: '',
      },
      ville: {
         type: String,
         required: true,
         trim: true,
      },
      adresseCollecte: {
         type: String,
         required: [true, "L'adresse exacte de collecte est requise."],
         trim: true,
      },
      images: {
         type: [String],
         default: [],
      },
      vendeur: {
         type: mongoose.Schema.Types.ObjectId,
         ref: 'User',
         required: true,
      },
      vues: {
         type: Number,
         default: 0,
      },
      statut: {
         type: String,
         enum: ['en_attente', 'valide', 'refuse', 'vendu', 'collecté'],
         default: 'en_attente',
      },
   },
   {
      timestamps: true,
   }
);

dechetSchema.virtual('imageUrl').get(function () {
   if (this.images && this.images.length > 0) {
      const baseUrl = process.env.BACKEND_URL || 'http://localhost:3000';
      return `${baseUrl}/uploads/dechet_images/${this.images[0]}`;
   }
   return null;
});

dechetSchema.set('toJSON', { virtuals: true });
dechetSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Dechet', dechetSchema);
