const express = require('express');
const router = express.Router();

const dechetController = require('../controllers/dechetController');
const authMiddleware = require('../middlewares/authMiddleware');
const optionalAuthMiddleware = require('../middlewares/optionalAuthMiddleware');
const createUploadMiddleware = require('../middlewares/uploadMiddleware');
const validateObjectId = require('../middlewares/validateObjectId');
const verificationMiddleware = require('../middlewares/verificationMiddleware');
const validationMiddleware = require('../middlewares/validationMiddleware');
const {
   dechetCreateSchema,
   dechetUpdateSchema,
} = require('../validations/schemas.js');

router.get('/', dechetController.listesDechets);
router.get('/categories', dechetController.getCategories);
router.get('/me', authMiddleware, dechetController.getMesAnnonces);
router.get('/stats/me', authMiddleware, dechetController.getUserDechetStats);

router.get(
   '/:id',
   validateObjectId('id'),
   optionalAuthMiddleware,
   dechetController.detailDechet
);

router.post(
   '/',
   authMiddleware,
   verificationMiddleware,
   createUploadMiddleware('dechet_images').array('images', 5),
   validationMiddleware(dechetCreateSchema),
   dechetController.ajouterDechet
);

router.put(
   '/:id',
   authMiddleware,
   createUploadMiddleware('dechet_images').array('images', 5),
   validationMiddleware(dechetUpdateSchema),
   dechetController.modifierDechet
);

router.delete('/:id', authMiddleware, dechetController.supprimerDechet);

module.exports = router;
