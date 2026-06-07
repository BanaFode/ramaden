const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs");

const createUploadMiddleware = (uploadType) => {
   const uploadDir = path.join(__dirname, "..", "uploads", uploadType); 

   fs.mkdirSync(uploadDir, { recursive: true });

   // Configuration du stockage pour Multer
   const storage = multer.diskStorage({
      // Définit le dossier de destination pour les fichiers téléchargés
      destination: function (req, file, cb) {
         cb(null, uploadDir); 
      },
      // Définit le nom du fichier une fois téléchargé
      filename: function (req, file, cb) {
         // Génère un nom de fichier unique en utilisant un hash aléatoire et l'extension originale
         const uniqueSuffix = crypto.randomBytes(8).toString("hex");
         const ext = path.extname(file.originalname); // Récupère l'extension du fichier original
         cb(null, uniqueSuffix + ext); // Combine le hash unique et l'extension
      },
   });

   // Fonction de filtrage des fichiers pour n'accepter que les images et les PDF
   function fileFilter(req, file, cb) {
      // Types de fichiers autorisés (expressions régulières pour les extensions et les types MIME)
      const allowedTypes = /jpeg|jpg|png|gif|pdf|avif|webp/;
      // Teste l'extension du fichier
      const extname = allowedTypes.test(
         path.extname(file.originalname).toLowerCase().substring(1)
      );
      // Teste le type MIME du fichier
      const mimetype = allowedTypes.test(file.mimetype);

      // Si l'extension et le type MIME sont autorisés, accepte le fichier
      if (extname && mimetype) {
         return cb(null, true);
      }
      // Sinon, rejette le fichier avec un message d'erreur
      cb(
         new Error(
            'Seules les images et les PDF sont acceptés (jpeg, jpg, png, gif, pdf, webp, avif).'
         )
      );
   }

   // Initialisation de Multer avec les configurations définies
   const upload = multer({
      storage, // Utilise la configuration de stockage définie ci-dessus
      limits: { fileSize: 25 * 1024 * 1024 }, // Limite la taille des fichiers à 25 Mo
      fileFilter, // Applique le filtre de fichiers défini ci-dessus
   });

   return upload;
};

// Exportation de la fonction pour créer l'instance Multer configurée
module.exports = createUploadMiddleware;