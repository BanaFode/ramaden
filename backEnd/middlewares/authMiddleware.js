const jwt = require("jsonwebtoken");
const User = require("../models/User.js");

/**
 * @function authMiddleware
 * @description Middleware d'authentification JWT.
 * Vérifie la validité du jeton d'authentification, décode les informations de l'utilisateur
 * et les attache à l'objet `req.user` pour les middlewares/contrôleurs suivants.
 * - L'objet de requête Express.
 * - L'objet de réponse Express.
 * next - La fonction middleware suivante.
 */
async function authMiddleware(req, res, next) {
   try {
      // Récupération de l'en-tête d'autorisation
      const authHeader = req.headers?.authorization;
      // Vérification de la présence et du format du jeton (doit commencer par "Bearer ")
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
         return res.status(401).json({ message: "Token d'authentification manquant ou mal formaté." });
      }

      // Extraction du jeton de l'en-tête
      const token = authHeader.split(" ")[1];
      // Vérification et décodage du jeton JWT en utilisant la clé secrète
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Recherche de l'utilisateur dans la base de données en utilisant l'ID décodé
      // Le mot de passe est exclu pour des raisons de sécurité
      const user = await User.findById(decoded.userId).select("-password");
      if (!user) {
         return res.status(401).json({ message: "Utilisateur associé au jeton non trouvé." });
      }
      

      // Attache les informations de l'utilisateur (ID, rôle et statut de vérification) à l'objet `req`
      req.user = { userId: user._id.toString(), role: user.role, verifie: user.verifie };
      next(); // Passe au middleware/contrôleur suivant
   } catch (error) {
      console.error("Erreur dans le middleware d'authentification:", error.message);
      // Gestion des erreurs de jeton (ex: jeton expiré, invalide)
      return res.status(401).json({ message: "Jeton d'authentification invalide ou expiré." });
   }
}

// Exportation du middleware d'authentification
module.exports = authMiddleware;