const Joi = require('joi');

// Fichier contenant les schémas de validation pour les données utilisateur et déchets

// Schéma de validation pour l'inscription utilisateur
const registerSchema = Joi.object({
   email: Joi.string().email().required().messages({
      'string.email': "L'email doit être une adresse email valide.",
      'any.required': "L'email est requis.",
   }),
   password: Joi.string()
      .min(8)
      .regex(/[A-Z]/)
      .regex(/[^a-zA-Z0-9]/)
      .required()
      .messages({
         'string.min': 'Le mot de passe doit contenir au moins 8 caractères.',
         'string.pattern.base':
            'Le mot de passe doit contenir au moins une majuscule et un caractère spécial.',
         'any.required': 'Le mot de passe est requis.',
      }),
   role: Joi.string()
      .valid('acheteur', 'vendeur', 'collecteur')
      .required()
      .messages({
         'any.only': "Le rôle sélectionné n'est pas valide.",
         'any.required': 'Le rôle est requis.',
      }),
   nom: Joi.string().min(2).required().messages({
      'string.min': 'Le nom doit contenir au moins 2 caractères.',
      'any.required': 'Le nom est requis.',
   }),
   contactTel: Joi.string().allow('', null),
   contactWhatsapp: Joi.string().allow('', null),
   ville: Joi.string().allow('', null),
   boutique: Joi.string().allow('', null),
});

// Schéma de validation pour la connexion utilisateur
const loginSchema = Joi.object({
   email: Joi.string().email().required().messages({
      'string.email': "L'email doit être une adresse email valide.",
      'any.required': "L'email est requis.",
   }),
   password: Joi.string().required().messages({
      'any.required': 'Le mot de passe est requis.',
   }),
});

// Schéma pour la création d'un déchet
const dechetCreateSchema = Joi.object({
   categorie: Joi.string().required().messages({
      'any.required': 'La catégorie est requise.',
   }),
   poids: Joi.number()
      .positive()
      .required()
      .messages({ 'any.required': 'Le poids est requis.' }),
   unite: Joi.string()
      .valid('kg', 'tonne')
      .required()
      .messages({ 'any.required': "L'unité est requise." }),
   prixParKilo: Joi.number()
      .min(0)
      .required()
      .messages({ 'any.required': 'Le prix au kilo est requis.' }),
   adresseCollecte: Joi.string()
      .required()
      .messages({ 'any.required': "L'adresse de collecte est requise." }),
   description: Joi.string().allow('', null),
   ville: Joi.string().required().messages({
      'any.required': 'La ville est requise.',
   }),
   typeRecyclage: Joi.string().allow('', null),
   disponibilite: Joi.string().valid('immédiate', 'sur_rendez_vous').optional(),
});

// Schéma pour la modification d'un déchet (champs optionnels)
const dechetUpdateSchema = dechetCreateSchema.fork(
   Object.keys(dechetCreateSchema.describe().keys),
   (schema) => schema.optional()
);

// Schéma pour la mise à jour du profil utilisateur
const profileUpdateSchema = Joi.object({
   email: Joi.string().email().optional().messages({
      'string.email': "L'email doit être une adresse email valide.",
      'string.base': "L'email doit être une chaîne de caractères.",
   }),
   contactTel: Joi.string().allow('', null).messages({
      'string.base':
         'Le numéro de téléphone doit être une chaîne de caractères.',
   }),
   contactWhatsapp: Joi.string().allow('', null).messages({
      'string.base': 'Le numéro WhatsApp doit être une chaîne de caractères.',
   }),
   ville: Joi.string().allow('', null).messages({
      'string.base': 'La ville doit être une chaîne de caractères.',
   }),
   nom: Joi.string().allow('', null).optional().messages({
      'string.base': 'Le nom doit être une chaîne de caractères.',
   }),
   boutique: Joi.string().allow('', null).messages({
      'string.base':
         'Le nom de la boutique doit être une chaîne de caractères.',
   }),
});

// Exportation des schémas de validation pour utilisation dans les contrôleurs
module.exports = {
   registerSchema,
   loginSchema,
   dechetCreateSchema,
   dechetUpdateSchema,
   profileUpdateSchema,
};
