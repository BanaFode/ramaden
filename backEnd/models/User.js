const mongoose = require('mongoose');

/**
 * @description Schéma Mongoose pour les utilisateurs de l'application.
 * Il regroupe différents types d'utilisateurs : réparateurs, vendeurs et administrateurs.
 */
const userSchema = new mongoose.Schema(
   {
      email: {
         type: String,
         required: [true, "L'adresse e-mail est requise"],
         unique: true, // L'adresse e-mail doit être unique
         lowercase: true, // Convertit l'e-mail en minuscules avant de sauvegarder
         trim: true, // Supprime les espaces blancs au début et à la fin
         match: [/^\S+@\S+\.\S+$/, 'Veuillez entrer une adresse e-mail valide'], // Validation du format de l'e-mail
      },
      password: {
         type: String,
         required: [true, 'Le mot de passe est requis'],
         minlength: [8, 'Le mot de passe doit contenir au moins 8 caractères'],
         validate: {
            validator: function (val) {
               // Le mot de passe doit contenir au moins une majuscule et un caractère spécial
               return /[A-Z]/.test(val) && /[^a-zA-Z0-9]/.test(val);
            },
            message:
               'Le mot de passe doit contenir au moins une majuscule et un caractère spécial',
         },
      },
      role: {
         type: String,
         enum: ['acheteur', 'vendeur', 'collecteur', 'admin'],
         default: 'vendeur',
      },
      contactTel: {
         type: String,
         default: '',
      },
      contactWhatsapp: {
         type: String,
         default: '',
      },
      ville: {
         type: String,
         default: '',
      },
      nom: {
         type: String,
         default: '',
      },
      boutique: {
         type: String,
         default: '',
      },
      verifie: {
         type: Boolean,
         default: false, // Indique si le compte utilisateur a été vérifié (ex: par un admin)
      },
      jetonReinitialisationMotDePasse: String,
      expirationJetonReinitialisationMotDePasse: Date,
   },
   {
      timestamps: true, // Ajoute automatiquement les champs `createdAt` et `updatedAt`
   }
);

// Exportation du modèle User basé sur le schéma défini
module.exports = mongoose.model('User', userSchema);
