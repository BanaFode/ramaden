const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();

// Configuration des middlewares globaux
app.use(
   cors({
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
   })
);
app.use(express.json()); // Parse les requêtes JSON entrantes
app.use(express.urlencoded({ extended: true })); // Parse les requêtes URL-encoded

// Endpoint pour servir les images des déchets (nouvelle convention)
app.get('/uploads/dechet_images/:imageName', (req, res) => {
   const imageName = req.params.imageName;
   const imagePath = path.join(
      __dirname,
      'uploads',
      'dechet_images',
      imageName
   );

   res.setHeader(
      'Access-Control-Allow-Origin',
      process.env.FRONTEND_URL || 'http://localhost:5173'
   );

   const ext = path.extname(imageName).toLowerCase();
   let contentType = 'application/octet-stream';
   if (ext === '.jpg' || ext === '.jpeg') {
      contentType = 'image/jpeg';
   } else if (ext === '.png') {
      contentType = 'image/png';
   } else if (ext === '.gif') {
      contentType = 'image/gif';
   } else if (ext === '.webp') {
      contentType = 'image/webp';
   }
   res.setHeader('Content-Type', contentType);

   res.sendFile(imagePath, (err) => {
      if (err) {
         console.error('Error sending dechet image:', err);
         res.status(404).send('Image not found');
      }
   });
});

// Configuration du dossier pour les fichiers statiques (images uploadées)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Importation des routes de l'API
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const dechetRoutes = require('./routes/dechetRoutes');

const adminRoutes = require('./routes/adminRoutes');

const paiementRoutes = require('./routes/paiementRoutes');
const collecteRoutes = require('./routes/collecteRoutes');

// Montage des routes sur leurs chemins respectifs
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dechets', dechetRoutes);

app.use('/api/admin', adminRoutes);
app.use('/api/paiements', paiementRoutes);
app.use('/api/collectes', collecteRoutes);

const attachIoRoutes = (io) => {
   const messageRoutes = require('./routes/messageRoutes')(io);
   app.use('/api/messages', messageRoutes);
};

module.exports = { app, attachIoRoutes };
