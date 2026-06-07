const dotenv = require('dotenv');
dotenv.config(); // Charge les variables d'environnement du fichier .env

const http = require('http');
const { Server } = require('socket.io');
const { app, attachIoRoutes } = require('./app');
const connectDB = require('./config/db');

// Vérification de la configuration essentielle au démarrage de l'application
// S'assure que la variable d'environnement JWT_SECRET est définie, car elle est cruciale pour l'authentification.
if (!process.env.JWT_SECRET) {
   console.error(
      "ERREUR FATALE: La variable d'environnement JWT_SECRET n'est pas définie. Veuillez la configurer dans votre fichier .env"
   );
   process.exit(1); // Arrête l'application si la configuration essentielle est manquante
}

// Définit le port sur lequel le serveur écoutera. Utilise la variable d'environnement PORT ou le port 3000 par défaut.
const PORT = process.env.PORT || 3000;

/**
 * @function lancerServer
 * @description Fonction asynchrone pour démarrer le serveur Express et établir la connexion à la base de données.
 */
async function lancerServer() {
   try {
      // Tente de se connecter à la base de données MongoDB
      await connectDB();
      console.log('Connexion à la base de données établie.');

      // Crée un serveur HTTP en utilisant l'application Express
      const server = http.createServer(app);
      const io = new Server(server, {
         cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:5173',
            methods: ['GET', 'POST'],
         },
      });

      // Attache les routes qui dépendent de socket.io
      attachIoRoutes(io);

      io.on('connection', (socket) => {
         console.log('Un utilisateur est connecté');

         socket.on('joindreRoom', (userId) => {
            socket.join(userId);
            console.log(`L\'utilisateur a rejoint la room ${userId}`);
         });

         socket.on('disconnect', () => {
            console.log("Un utilisateur s'est déconnecté");
         });
      });

      // Le serveur commence à écouter les requêtes sur le port défini
      server.listen(PORT, () => {
         console.log(`Serveur lancé sur le port ${PORT}`);
      });

      // Gestion des erreurs du serveur (ex: port déjà utilisé)
      server.on('error', (error) => {
         if (error.code === 'EADDRINUSE') {
            console.error(
               `Erreur serveur : le port ${PORT} est déjà utilisé. ` +
                  'Arrêtez l’autre instance du serveur ou changez la variable PORT.'
            );
         } else {
            console.error('Erreur serveur :', error);
         }
         process.exit(1); // Arrête l'application en cas d'erreur serveur
      });
   } catch (error) {
      // Gestion des erreurs survenant lors du démarrage du serveur ou de la connexion à la DB
      console.error("Erreur au démarrage de l'application :", error);
      process.exit(1); // Arrête l'application en cas d'erreur critique au démarrage
   }
}

// Appelle la fonction pour lancer le serveur
lancerServer();
