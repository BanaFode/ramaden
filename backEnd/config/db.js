// Importation des dépendances nécessaires
const mongoose = require('mongoose');

// Fonction asynchrone pour établir la connexion à la base de données MongoDB
async function connectDB() {
   try {
      // Tentative de connexion à MongoDB avec l'URI fourni dans les variables d'environnement
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('Connecté à MongoDB'); // Message de succès en cas de connexion réussie
   } catch (error) {
      // Gestion des erreurs de connexion
      console.error('Erreur de connexion à MongoDB :', error.message);
      process.exit(1); // Arrête l'application en cas d'échec de la connexion
   }
}

// Exportation de la fonction de connexion pour l'utiliser dans d'autres parties de l'application
module.exports = connectDB;
