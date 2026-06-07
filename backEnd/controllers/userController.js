const User = require('../models/User');
const Dechet = require('../models/Dechet');
const AdminLog = require('../models/AdminLog');

/**
 * @function profilUser
 * @description Obtient le profil de l'utilisateur actuellement connecté.
 */
async function profilUser(req, res) {
   try {
      const userId = req.user.userId; // L'ID de l'utilisateur est extrait du jeton JWT (via authMiddleware)
      // Recherche de l'utilisateur par ID, en excluant le mot de passe pour des raisons de sécurité
      const user = await User.findById(userId).select('-password');
      if (!user) {
         return res.status(404).json({ message: 'Utilisateur non trouvé' });
      }
      res.status(200).json(user);
   } catch (error) {
      console.error(
         'Erreur lors de la récupération du profil utilisateur:',
         error.message
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la récupération du profil.',
      });
   }
}

/**
 * @function modifierProfilUser
 * @description Met à jour les informations du profil de l'utilisateur connecté.

 */
async function modifierProfilUser(req, res) {
   try {
      const userId = req.user.userId; // L'ID de l'utilisateur est extrait du jeton JWT
      // Extraction des champs modifiables du corps de la requête
      const { contactTel, contactWhatsapp, ville, nom, boutique } = req.body;

      const user = await User.findById(userId);
      if (!user) {
         return res.status(404).json({ message: 'Utilisateur non trouvé' });
      }

      // Mise à jour des champs si les valeurs sont fournies
      if (contactTel) user.contactTel = contactTel;
      if (contactWhatsapp) user.contactWhatsapp = contactWhatsapp;
      if (ville) user.ville = ville;
      if (nom) user.nom = nom;
      if (boutique) user.boutique = boutique;

      // Capture valeur avant modification
      const oldUser = {
         contactTel: user.contactTel,
         contactWhatsapp: user.contactWhatsapp,
         ville: user.ville,
         nom: user.nom,
         boutique: user.boutique,
      };

      // Mise à jour des champs si les valeurs sont fournies
      if (contactTel) user.contactTel = contactTel;
      if (contactWhatsapp) user.contactWhatsapp = contactWhatsapp;
      if (ville) user.ville = ville;
      if (nom) user.nom = nom;
      if (boutique) user.boutique = boutique;

      // Sauvegarde des modifications du profil
      await user.save();

      // Capture valeur apres modification
      const newUser = {
         contactTel: user.contactTel,
         contactWhatsapp: user.contactWhatsapp,
         ville: user.ville,
         nom: user.nom,
         boutique: user.boutique,
      };

      // Retourne l'objet utilisateur mis à jour
      res.status(200).json(user);
   } catch (error) {
      // Gestion spécifique des erreurs de validation Mongoose
      if (error.name === 'ValidationError') {
         const errors = Object.values(error.errors).map((err) => err.message);
         return res.status(400).json({
            message: 'Erreur de validation lors de la mise à jour du profil.',
            errors: errors,
         });
      }
      console.error(
         'Erreur lors de la modification du profil utilisateur:',
         error.message
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la mise à jour du profil.',
      });
   }
}

/**
 * @function mesDechets
 * @description Liste tous les déchets mis en vente par l'utilisateur connecté.
 */
async function mesDechets(req, res) {
   try {
      const userId = req.user.userId;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 5;
      const skip = (page - 1) * limit;

      const totalDechets = await Dechet.countDocuments({ vendeur: userId });

      const dechets = await Dechet.find({ vendeur: userId })
         .sort({ createdAt: -1 })
         .skip(skip)
         .limit(limit);

      res.status(200).json({
         dechets,
         total: totalDechets,
         page,
         pages: Math.ceil(totalDechets / limit),
      });
   } catch (error) {
      console.error(
         "Erreur lors de la récupération des déchets de l'utilisateur:",
         error.message
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la récupération des déchets.',
      });
   }
}

// Exportation des fonctions du contrôleur utilisateur
/**
 * @function supprimerUser
 * @description Supprime un utilisateur et toutes ses annonces associées.
 */
async function supprimerUser(req, res) {
   try {
      const userIdToDelete = req.params.id; // ID de l'utilisateur à supprimer
      const requestingUserRole = req.user.role; // Rôle de l'utilisateur qui fait la requête (via authMiddleware)

      // Vérification des autorisations: Seul un administrateur peut supprimer un utilisateur
      if (requestingUserRole !== 'admin') {
         return res.status(403).json({
            message:
               'Accès refusé. Seuls les administrateurs peuvent supprimer des utilisateurs.',
         });
      }

      // Vérifier si l'utilisateur existe
      const user = await User.findById(userIdToDelete);
      if (!user) {
         return res.status(404).json({ message: 'Utilisateur non trouvé.' });
      }

      const deletedUserName = user.nom || user._id;

      // Supprimer toutes les annonces (Dechets) associées à cet utilisateur
      const result = await Dechet.deleteMany({ vendeur: userIdToDelete });
      console.log(
         `${result.deletedCount} annonces de déchets supprimées pour l'utilisateur ${userIdToDelete}.`
      );

      // Supprimer l'utilisateur
      await User.findByIdAndDelete(userIdToDelete);

      await AdminLog.create({
         admin: req.user.userId,
         action: 'Suppression Utilisateur',
         description: `L'administrateur a supprimé l'utilisateur ${deletedUserName} et ses ${result.deletedCount} annonces de déchets.`,
         cible: userIdToDelete,
         typeCible: 'User',
         data: {
            deletedUser: {
               _id: user._id,
               nom: user.nom,
               email: user.email,
            },
            deletedDechetsCount: result.deletedCount,
         },
      });

      res.status(200).json({
         message: 'Utilisateur et ses annonces supprimés avec succès.',
      });
   } catch (error) {
      console.error(
         `Erreur lors de la suppression de l'utilisateur :`,
         error.message
      );
      res.status(500).json({
         message: "Erreur serveur lors de la suppression de l'utilisateur.",
      });
   }
}

// Exportation des fonctions du contrôleur utilisateur
module.exports = {
   profilUser,
   modifierProfilUser,
   mesDechets,
   supprimerUser,
};
