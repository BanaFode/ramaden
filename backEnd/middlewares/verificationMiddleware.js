/**
 * @function verificationMiddleware
 * @description Middleware pour vérifier si l'utilisateur est vérifié.
 * Empêche l'accès si l'utilisateur n'est pas vérifié.
 * @param {Object} req - L'objet de requête Express.
 * @param {Object} res - L'objet de réponse Express.
 * @param {Function} next - La fonction middleware suivante.
 */
const verificationMiddleware = (req, res, next) => {
   // Un admin (ex: premier compte créé) ne doit pas être bloqué par la vérification
   if (req.user?.role === 'admin') return next();

   if (!req.user || !req.user.verifie) {
      return res
         .status(403)
         .json({ message: "Accès refusé. Votre compte n'est pas vérifié." });
   }
   next();
};

module.exports = verificationMiddleware;
