const User = require('../models/User.js');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const envoyerEmail = require('../config/email.js');
const { registerSchema, loginSchema } = require('../validations/schemas.js');

// --- Fonction d'aide pour le modèle d'e-mail ---
/**
 * @description Crée le corps HTML d'un e-mail en utilisant un modèle standard.
 * @param  titre - Le titre principal de l'e-mail.
 * @param  contenuHtml - Le contenu HTML principal du corps de l'e-mail.
 * @returns  - Le corps complet de l'e-mail en HTML.
 */
const creerTemplateEmail = (titre, contenuHtml) => {
   return `
  <body style="margin: 0; padding: 0; background-color: #f3f4f6;">
    <div style="font-family: Arial, sans-serif; background-color: #f3f4f6; color: #333; max-width: 600px; margin: auto;">
      <div style="background-color: #ffffff; padding: 0; border-radius: 16px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); overflow: hidden;">
        <div style="background: linear-gradient(to right, #EF4444, #F97316); padding: 20px 30px;"> 
          <h1 style="color: #ffffff; font-size: 28px; font-weight: bold; text-align: center; margin: 0;">RAMADEN recycling</h1>
        </div>
        <div style="padding: 30px;">
          <h2 style="color: #1f2937; text-align: center;">${titre}</h2>
          ${contenuHtml}
        </div>
        <div style="text-align: center; padding: 20px 30px; border-top: 1px solid #eee; font-size: 12px; color: #6b7280;"> 
          <p style="margin: 0;">RAMADEN recycling - Votre plateforme de confiance pour la gestion et la vente de déchets recyclables.</p>
          <p style="margin: 5px 0 0 0;">&copy; ${new Date().getFullYear()} RAMADEN recycling. Tous droits réservés.</p>
        </div>
      </div>
    </div>
  </body>
  `;
};

/**
 * @function inscriptionUser
 * @description Gère l'inscription d'un nouvel utilisateur.

 */
async function inscriptionUser(req, res) {
   try {
      // Validation avec Joi
      const { error, value } = registerSchema.validate(req.body);
      if (error) {
         return res.status(400).json({ message: error.details[0].message });
      }

      const {
         email,
         password,
         role,
         nom,
         contactTel,
         contactWhatsapp,
         ville,
         boutique,
      } = value;

      // Vérification si l'utilisateur existe déjà
      const existingUser = await User.findOne({ email });
      if (existingUser) {
         return res
            .status(409)
            .json({ message: 'Cet email est déjà utilisé.' });
      }

      // Hachage du mot de passe avant de le sauvegarder
      const hashedPassword = await bcrypt.hash(password, 10);

      // --- Début de la logique pour l'attribution du rôle au premier utilisateur ---
      // Vérifie si la collection d'utilisateurs est vide.
      // Si c'est le cas, le premier utilisateur enregistré se voit attribuer le rôle 'admin'.
      // Ceci est une mesure d'initialisation pour garantir qu'un administrateur existe dans le système.
      let userRole = role;
      const userCompter = await User.countDocuments();
      if (userCompter === 0) {
         userRole = 'admin'; // Le premier utilisateur enregistré devient administrateur
      } else if (role === 'admin') {
         return res.status(403).json({
            message:
               "L'inscription en tant qu'administrateur n'est pas autorisée.",
         });
      }
      // --- Fin de la logique pour l'attribution du rôle au premier utilisateur ---

      // Création d'une nouvelle instance d'utilisateur
      const newUser = new User({
         email,
         password: hashedPassword,
         role: userRole,
         nom,
         contactTel,
         contactWhatsapp,
         ville,
         boutique,
      });

      // Sauvegarde du nouvel utilisateur dans la base de données
      await newUser.save();

      res.status(201).json({
         message:
            'Utilisateur créé avec succès. Vous pouvez maintenant vous connecter.',
      });
   } catch (error) {
      console.error(
         `Erreur lors de l'inscription de l'utilisateur :`,
         error.message
      );
      // Gestion spécifique des erreurs de validation Mongoose
      if (error.name === 'ValidationError') {
         const errors = Object.values(error.errors).map((err) => err.message);
         return res.status(400).json({
            message: `Erreur de validation lors de l'inscription.`,
            errors: errors,
         });
      }
      res.status(500).json({
         message: "Erreur serveur lors de l'inscription.",
      });
   }
}

/**
 * @function connexionUser
 * @description Gère la connexion d'un utilisateur existant.

 */
async function connexionUser(req, res) {
   try {
      // Validation avec Joi
      const { error, value } = loginSchema.validate(req.body);
      if (error) {
         return res.status(400).json({ message: error.details[0].message });
      }

      const { email, password } = value;

      // Recherche de l'utilisateur par email dans la base de données
      const user = await User.findOne({ email });
      if (!user) {
         return res
            .status(401)
            .json({ message: 'Email ou mot de passe incorrect.' });
      }

      // Comparaison du mot de passe fourni avec le mot de passe haché stocké en base
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
         return res
            .status(401)
            .json({ message: 'Email ou mot de passe incorrect.' });
      }

      // Génération d'un jeton JWT pour l'authentification de l'utilisateur
      const token = jwt.sign(
         { userId: user._id, role: user.role },
         process.env.JWT_SECRET,
         { expiresIn: '7d' } // Le jeton expire après 7 jours
      );

      // Envoi du jeton et des informations utilisateur en réponse
      res.status(200).json({
         token,
         userId: user._id,
         role: user.role,
         verifie: user.verifie,
      });
   } catch (error) {
      console.error(
         `Erreur lors de la connexion de l'utilisateur :`,
         error.message
      );
      res.status(500).json({ message: 'Erreur serveur lors de la connexion.' });
   }
}

/**
 * @function demandeReinitialisationMdp
 * @description Gère la demande de réinitialisation de mot de passe.

 */
async function demandeReinitialisationMdp(req, res) {
   try {
      const { email } = req.body;
      const utilisateur = await User.findOne({ email });

      if (!utilisateur) {
         return res
            .status(200)
            .json({ message: "Vous n'avez de compte associé à ce mail." });
      }

      const jeton = crypto.randomBytes(20).toString('hex');
      utilisateur.jetonReinitialisationMotDePasse = jeton;
      utilisateur.expirationJetonReinitialisationMotDePasse =
         Date.now() + 900000; // 15 minute
      await utilisateur.save();

      // Construction du lien de réinitialisation avec le jeton
      const lienReinitialisation = `${process.env.FRONTEND_URL}/reinitialiser-mdp/${jeton}`;

      // Définition du sujet de l'e-mail
      const sujet = 'Réinitialisation de votre mot de passe';
      const contenuHtml = `<p style="color: #374151; font-size: 16px;">Bonjour ${utilisateur.nom},</p>
                  <p style="color: #374151; font-size: 16px;">Vous avez demandé la réinitialisation de votre mot de passe. Veuillez cliquer sur le bouton ci-dessous pour continuer :</p>
                  <p style="text-align: center; margin: 30px 0;"><a href="${lienReinitialisation}" style="background-color: #F97316; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;">Réinitialiser le mot de passe</a></p>
                  <p style="color: #374151; font-size: 16px;">Ce lien expirera dans 15 minute.</p>
                  <p style="color: #374151; font-size: 16px;">Si vous n'êtes pas à l'origine de cette demande, veuillez ignorer cet e-mail.</p>`;

      const html = creerTemplateEmail(sujet, contenuHtml);

      await envoyerEmail(utilisateur.email, sujet, html);

      res.status(200).json({
         message: 'Un lien de réinitialisation a été envoyé sur cet e-mail.',
      });
   } catch (error) {
      console.error(
         'Erreur lors de la demande de réinitialisation du mot de passe:',
         error
      );
      res.status(500).json({ message: 'Erreur serveur.' });
   }
}

/**
 * @function reinitialiserMdp
 * @description Réinitialise le mot de passe de l'utilisateur avec un jeton valide.

 */
async function reinitialiserMdp(req, res) {
   try {
      const { jeton, nouveauMotDePasse } = req.body;

      if (!jeton || !nouveauMotDePasse) {
         return res.status(400).json({
            message: 'Le jeton et le nouveau mot de passe sont requis.',
         });
      }

      const utilisateur = await User.findOne({
         jetonReinitialisationMotDePasse: jeton,
         expirationJetonReinitialisationMotDePasse: { $gt: Date.now() },
      });

      if (!utilisateur) {
         return res.status(400).json({ message: 'Jeton invalide ou expiré.' });
      }

      const motDePasseHache = await bcrypt.hash(nouveauMotDePasse, 10);
      utilisateur.password = motDePasseHache;
      utilisateur.jetonReinitialisationMotDePasse = undefined;
      utilisateur.expirationJetonReinitialisationMotDePasse = undefined;
      await utilisateur.save();

      const sujet = 'Confirmation de la modification de votre mot de passe';
      const contenuHtml = `<p style="color: #374151; font-size: 16px;">Bonjour ${utilisateur.nom},</p>
                  <p style="color: #374151; font-size: 16px;">Votre mot de passe a été modifié avec succès.</p>
                  <p style="color: #374151; font-size: 16px;">Si vous n'êtes pas à l'origine de cette modification, nous vous recommandons de sécuriser votre compte immédiatement.</p>`;

      const html = creerTemplateEmail(sujet, contenuHtml);

      await envoyerEmail(utilisateur.email, sujet, html);

      res.status(200).json({
         message: 'Votre mot de passe a été réinitialisé avec succès.',
      });
   } catch (error) {
      console.error(
         'Erreur lors de la réinitialisation du mot de passe:',
         error
      );
      res.status(500).json({ message: 'Erreur serveur.' });
   }
}

// Exportation des fonctions du contrôleur d'authentification
module.exports = {
   inscriptionUser,
   connexionUser,
   demandeReinitialisationMdp,
   reinitialiserMdp,
};
