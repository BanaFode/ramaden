/**
 * @function roleMiddleware
 * @description Middleware générique pour vérifier si l'utilisateur connecté a un rôle spécifique.
 * Ce middleware doit être utilisé après `authMiddleware` pour que `req.user` soit disponible.
 * @param {string} requiredRole - Le rôle requis pour accéder à la ressource.
 * @returns {Function} Un middleware Express qui vérifie le rôle de l'utilisateur.
 */
const roleMiddleware = (requiredRole) => {
  return (req, res, next) => {
    // Vérifie si l'utilisateur est authentifié et si son rôle correspond au rôle requis
    if (req.user && req.user.role === requiredRole) {
      next(); // Si le rôle correspond, passe au middleware/contrôleur suivant
    } else {
      // Si l'utilisateur n'est pas authentifié ou n'a pas le rôle requis, renvoie une erreur 403
      res.status(403).json({ message: `Accès refusé. Seuls les utilisateurs avec le rôle '${requiredRole}' sont autorisés.` });
    }
  };
};

module.exports = roleMiddleware;
