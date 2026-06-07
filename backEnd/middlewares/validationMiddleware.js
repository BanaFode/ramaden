/**
 * Middleware de validation des données avec Joi
 * @param {Joi.Schema} schema - Le schéma Joi à utiliser pour la validation
 */
const validationMiddleware = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      const errors = error.details.map(detail => detail.message);
      return res.status(400).json({
        message: 'Erreur de validation des données.',
        errors: errors,
      });
    }
    next();
  };
};

module.exports = validationMiddleware;
