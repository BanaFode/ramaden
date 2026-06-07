const jwt = require("jsonwebtoken");
const User = require("../models/User.js");

/**
 * @function optionalAuthMiddleware
 * @description Middleware d'authentification JWT optionnelle.
 * Tente de vérifier la validité du jeton d'authentification s'il est présent.
 * Si le jeton est valide, décode les informations de l'utilisateur et les attache à `req.user`.
 * Si le jeton est absent ou invalide, il ne retourne pas d'erreur mais passe simplement au middleware suivant.
 * @param {Object} req - L'objet de requête Express.
 * @param {Object} res - L'objet de réponse Express.
 * @param {Function} next - La fonction middleware suivante.
 */
async function optionalAuthMiddleware(req, res, next) {
   try {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith("Bearer ")) {
         const token = authHeader.split(" ")[1];
         const decoded = jwt.verify(token, process.env.JWT_SECRET);
         const user = await User.findById(decoded.userId).select("-password");
         if (user) {
            req.user = { userId: user._id.toString(), role: user.role };
         }
      }
   } catch (error) {
      // En cas d'erreur (jeton invalide, etc.), on ne fait rien et on continue.
      // L'utilisateur ne sera simplement pas authentifié.
      console.error("Erreur dans le middleware d'authentification optionnelle:", error.message);
   }
   next();
}

module.exports = optionalAuthMiddleware;
