const nodemailer = require('nodemailer');

// La configuration du transporteur est basée sur les variables d'environnement
const transporteur = nodemailer.createTransport({
   host: process.env.EMAIL_HOST,
   port: process.env.EMAIL_PORT,
   secure: process.env.EMAIL_PORT == 465, // true pour le port 465, false pour les autres
   auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
   },
});

/**
 * @description Envoie un e-mail.
 * @param  destinataire - L'adresse e-mail du destinataire.
 * @param  sujet - Le sujet de l'e-mail.
 * @param  html - Le corps de l'e-mail au format HTML.
 * @returns {Promise} - Une promesse qui se résout avec les informations sur l'e-mail envoyé.
 */
const envoyerEmail = async (destinataire, sujet, html) => {
   try {
      const optionsEmail = {
         from: `"RAMADEN recycling" <${process.env.EMAIL_USER}>`,
         to: destinataire,
         subject: sujet,
         html: html,
      };

      const info = await transporteur.sendMail(optionsEmail);
      return info;
   } catch (error) {
      console.error("Erreur lors de l'envoi de l'e-mail:", error);
      throw new Error("L'envoi de l'e-mail a échoué.");
   }
};

module.exports = envoyerEmail;
