// Importation de mongoose pour utiliser ses outils liés à MongoDB
const mongoose = require('mongoose');

/**
 * Middleware pour valider le format d'un ObjectId MongoDB
 * @param {string} paramName - Le nom du paramètre à valider (par défaut : 'id')
 * @returns {Function} Une fonction middleware Express
 */
const validateObjectId = (paramName = 'id') => {
   // On retourne une fonction middleware qui sera exécutée pour chaque requête
   return (req, res, next) => {
      // On récupère la valeur du paramètre (exemple req.params.id si paramName = 'id')
      const id = req.params[paramName];

      // Vérification : est-ce que ce paramètre est un ObjectId MongoDB valide ?
      if (!mongoose.Types.ObjectId.isValid(id)) {
         // Si ce n'est pas valide, on répond avec une erreur 400 (Bad Request)
         return res.status(400).json({
            success: false, // Indique que la requête a échoué
            message: `Invalid ${paramName} format. Expected a valid MongoDB ObjectId.`, // Message clair
            error: `Cast to ObjectId failed for value "${id}"`, // Détail technique de l’erreur
         });
      }

      // Si tout est OK, on passe au middleware suivant
      next();
   };
};

// Export du middleware pour l'utiliser ailleurs dans le projet
module.exports = validateObjectId;
