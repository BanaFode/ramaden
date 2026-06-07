const User = require('../models/User.js');
// Le modèle Dechet est désormais la source de vérité pour les annonces
const Dechet = require('../models/Dechet.js');
const Paiement = require('../models/Paiement.js');
const AdminLog = require('../models/AdminLog');

const bcrypt = require('bcrypt');
const fs = require('fs/promises');
const path = require('path');

// Fonction pour obtenir tous les utilisateurs avec pagination
async function obtenirTousLesUtilisateurs(req, res) {
   try {
      const { page = 1, limit = 10 } = req.query;
      const skip = (page - 1) * limit;

      const usersQuery = User.find({})
         .select('-password') // Exclure les mots de passe pour des raisons de sécurité
         .sort({ createdAt: -1 }) // Trier par date de création décroissante
         .skip(skip)
         .limit(Number(limit));

      // Exécuter les deux requêtes en parallèle : obtenir les utilisateurs et leur nombre total
      const [users, totalUsers] = await Promise.all([
         usersQuery,
         User.countDocuments({}),
      ]);

      res.status(200).json({
         total: totalUsers,
         page: Number(page),
         users,
      });
   } catch (error) {
      console.error(
         'Erreur lors de la récupération de tous les utilisateurs:',
         error.message
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la récupération des utilisateurs',
      });
   }
}

// Fonction pour supprimer un utilisateur par son ID (accessible par lAdmin)
async function supprimerUtilisateurParAdmin(req, res) {
   try {
      const { id } = req.params;
      const userToDelete = await User.findById(id);

      if (!userToDelete) {
         return res.status(404).json({ message: 'Utilisateur non trouvé' });
      }

      // Empêcher la suppression si lutilisateur est un administrateur
      if (userToDelete.role === 'admin') {
         // Vérifier sil est le premier administrateur (le plus ancien)
         const firstAdmin = await User.findOne({ role: 'admin' }).sort({
            createdAt: 1,
         });
         if (firstAdmin && firstAdmin._id.equals(userToDelete._id)) {
            return res.status(403).json({
               message:
                  'Impossible de supprimer le premier administrateur du système.',
            });
         }

         // Vérifier sil est le dernier administrateur
         const adminCount = await User.countDocuments({ role: 'admin' });
         if (adminCount <= 1) {
            return res.status(403).json({
               message:
                  'Impossible de supprimer le dernier compte administrateur.',
            });
         }
      }

      // Supprimer toutes les annonces (déchets) associées à cet utilisateur
      await Dechet.deleteMany({ vendeur: userToDelete._id });

      await User.findByIdAndDelete(id);

      try {
         await AdminLog.create({
            admin: req.user.userId,
            action: 'Suppression utilisateur',
            description: ` à supprimé lutilisateur ${userToDelete.nom} (Email: ${userToDelete.email}).`,
            cible: userToDelete._id,
            typeCible: `Utilisateur (Activité: ${userToDelete.role})`,
            data: {
               email: userToDelete.email,
               nom: userToDelete.nom,
            },
         });
      } catch (logError) {
         console.error(
            'Erreur lors de lenregistrement du log AdminLog (suppression utilisateur):',
            logError
         );
      }

      res.status(200).json({
         message: 'Utilisateur et ses annonces supprimés avec succès',
      });
   } catch (error) {
      console.error(
         'Erreur lors de la suppression de lutilisateur par ladmin:',
         error.message
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la suppression de lutilisateur',
      });
   }
}

// Fonction pour mettre à jour un utilisateur par son ID (accessible par lAdmin)
async function mettreAJourUtilisateurParAdmin(req, res) {
   try {
      const { id } = req.params;
      const { nom, email, role, contactTel, contactWhatsapp, ville, boutique } =
         req.body;

      const user = await User.findById(id);
      if (!user) {
         return res.status(404).json({ message: 'Utilisateur non trouvé' });
      }

      // Si un mot de passe est fourni dans la requête, renvoyer une erreur
      if (req.body.password) {
         return res.status(400).json({
            message:
               "La mise à jour du mot de passe par un administrateur nest pas autorisée. Lutilisateur doit utiliser la fonction 'Mot de passe oublié'.",
         });
      }

      // Logique pour empêcher un administrateur de se rétrograder ou de supprimer le dernier admin
      if (req.user.userId === id && role && role !== 'admin') {
         return res.status(403).json({
            message:
               'Un administrateur ne peut pas rétrograder son propre compte.',
         });
      }
      if (role && role !== 'admin') {
         const adminCount = await User.countDocuments({ role: 'admin' });
         if (adminCount === 1 && user.role === 'admin') {
            return res.status(403).json({
               message:
                  'Impossible de rétrograder le dernier compte administrateur.',
            });
         }
      }

      // Empêcher la rétrogradation du premier administrateur
      if (role && role !== 'admin' && user.role === 'admin') {
         const firstAdmin = await User.findOne({ role: 'admin' }).sort({
            createdAt: 1,
         });
         if (firstAdmin && firstAdmin._id.equals(user._id)) {
            return res.status(403).json({
               message:
                  'Impossible de rétrograder le premier administrateur du système.',
            });
         }
      }

      // Mise à jour des champs de lutilisateur si fournis
      if (nom) user.nom = nom;
      if (email) user.email = email;
      if (role) user.role = role;
      if (contactTel) user.contactTel = contactTel;
      if (contactWhatsapp) user.contactWhatsapp = contactWhatsapp;
      if (ville) user.ville = ville;
      if (boutique) user.boutique = boutique;

      await user.save();

      try {
         const updatedFields = {};
         if (nom) updatedFields.nom = nom;
         if (email) updatedFields.email = email;
         if (role) updatedFields.role = role;
         if (contactTel) updatedFields.contactTel = contactTel;
         if (contactWhatsapp) updatedFields.contactWhatsapp = contactWhatsapp;
         if (ville) updatedFields.ville = ville;
         if (boutique) updatedFields.boutique = boutique;

         await AdminLog.create({
            admin: req.user.userId,
            action: 'Mise à jour infos utilisateur',
            description: `a mis à jour lutilisateur ${user.nom} (Email: ${user.email}).`,
            cible: user._id,
            typeCible: `Utilisateur (Activité: ${user.role})`,
            data: {
               email: user.email,
               champsConsernés: updatedFields,
            },
         });
      } catch (logError) {
         console.error(
            'Erreur lors de lenregistrement du log AdminLog (mise à jour utilisateur):',
            logError
         );
      }

      res.status(200).json({
         message: 'Les infos de lutilisateur mis à jour avec succès',
         user,
      });
   } catch (error) {
      if (error.name === 'ValidationError') {
         const errors = Object.values(error.errors).map((err) => err.message);
         return res.status(400).json({
            message:
               'Erreur de validation lors de la mise à jour de lutilisateur.',
            errors: errors,
         });
      }
      console.error(
         'Erreur lors de la mise à jour de lutilisateur par ladmin:',
         error.message
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la mise à jour de lutilisateur',
      });
   }
}

// Fonction pour supprimer un déchet par son ID (accessible par lAdmin)
async function supprimerDechetParAdmin(req, res) {
   try {
      const { id } = req.params;
      const dechet = await Dechet.findById(id).populate('vendeur', 'nom email');

      if (!dechet) {
         return res.status(404).json({ message: 'Déchet non trouvé' });
      }

      // Supprimer les images associées du serveur de fichiers
      if (dechet.images && dechet.images.length > 0) {
         const deletePromises = dechet.images.map((imageName) => {
            const imagePath = path.join(
               __dirname,
               '..',
               'uploads',
               'dechet_images',
               imageName
            );
            return fs.unlink(imagePath).catch((err) => {
               console.error(
                  `Erreur lors de la suppression de limage ${imagePath}:`,
                  err
               );
            });
         });
         await Promise.allSettled(deletePromises);
      }

      // Supprimer le document dechet de la base de données
      await dechet.deleteOne();

      try {
         await AdminLog.create({
            admin: req.user.userId,
            action: 'Suppression déchet',
            description: `a supprimé l'annonce de déchet \"${dechet.categorie} - ${dechet.typeRecyclage || ''}\" (ID: ${dechet._id}).`,
            cible: dechet._id,
            typeCible: `Déchet (catégorie: ${dechet.categorie})`,
            data: {
               categorie: dechet.categorie,
               typeRecyclage: dechet.typeRecyclage,
               proprietaire: dechet.vendeur
                  ? { nom: dechet.vendeur.nom, email: dechet.vendeur.email }
                  : { nom: 'Inconnu', email: 'Inconnu' },
            },
         });
      } catch (logError) {
         console.error(
            'Erreur lors de lenregistrement du log AdminLog (suppression déchet):',
            logError
         );
      }

      res.status(200).json({
         message: 'Déchet et images associées supprimés avec succès',
      });
   } catch (error) {
      console.error(
         'Erreur lors de la suppression du déchet par ladmin:',
         error.message
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la suppression du déchet',
      });
   }
}

// Fonction pour obtenir des statistiques globales du système
async function obtenirStatistiquesGlobales(req, res) {
   try {
      const [
         totalUsers,
         verifiedUsers,
         unverifiedUsers,
         adminUsers,
         totalDechets,
         pendingDechets,
         approvedDechets,
         rejectedDechets,
         soldDechets,
         totalSales,
         totalRevenueResult,
         averagePriceResult,
      ] = await Promise.all([
         User.countDocuments(),
         User.countDocuments({ verifie: true }),
         User.countDocuments({ verifie: false }),
         User.countDocuments({ role: 'admin' }),
         Dechet.countDocuments(),
         Dechet.countDocuments({ statut: 'en_attente' }),
         Dechet.countDocuments({ statut: 'valide' }),
         Dechet.countDocuments({ statut: 'refuse' }),
         Dechet.countDocuments({ statut: 'vendu' }),
         Paiement.countDocuments({ statut: 'réussi' }),
         Paiement.aggregate([
            { $match: { statut: 'réussi' } },
            { $group: { _id: null, total: { $sum: '$montant' } } },
         ]),
         Dechet.aggregate([
            { $group: { _id: null, avgPrice: { $avg: '$prixParKilo' } } },
         ]),
      ]);

      res.status(200).json({
         totalUsers,
         verifiedUsers,
         unverifiedUsers,
         adminUsers,
         totalDechets,
         pendingDechets,
         approvedDechets,
         rejectedDechets,
         soldDechets,
         totalSales,
         totalRevenue:
            totalRevenueResult.length > 0 ? totalRevenueResult[0].total : 0,
         averageDechetPrice:
            averagePriceResult.length > 0 ? averagePriceResult[0].avgPrice : 0,
      });
   } catch (error) {
      console.error(
         'Erreur lors de la récupération des statistiques globales:',
         error
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la récupération des statistiques',
      });
   }
}

// Fonction pour gérer le statut d un déchet (valider ou refuser)
async function gererStatutDechet(req, res) {
   try {
      const { id } = req.params;
      const { statut } = req.body; // Le statut peut être 'valide' ou 'refuse'

      // Validation du statut fourni
      if (!['valide', 'refuse'].includes(statut)) {
         return res
            .status(400)
            .json({ message: "Le statut doit être 'valide' ou 'refuse'." });
      }

      const dechet = await Dechet.findById(id);

      if (!dechet) {
         return res.status(404).json({ message: 'Déchet non trouvé' });
      }

      dechet.statut = statut; // Mise à jour du statut du déchet
      await dechet.save(); // Sauvegarde des modifications

      try {
         await AdminLog.create({
            admin: req.user.userId,
            action: 'Validation déchet',
            description: `a modifié le statut du déchet (ID: ${dechet._id}) => ${dechet.statut}.`,
            cible: dechet._id,
            typeCible: 'Déchet',
            data: {
               categorie: dechet.categorie,
               typeRecyclage: dechet.typeRecyclage,
               statutActuel: dechet.statut,
            },
         });
      } catch (logError) {
         console.error(
            'Erreur lors de lenregistrement du log AdminLog (gestion statut déchet):',
            logError
         );
      }

      res.status(200).json({
         message: `Statut du déchet mis à jour avec succès : ${statut}`,
         dechet,
      });
   } catch (error) {
      console.error(
         'Erreur lors de la gestion du statut du déchet:',
         error.message
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la gestion du statut du déchet',
      });
   }
}

// Fonction pour lister tous les déchets pour l'administration avec filtres et pagination
async function obtenirTousLesDechetAdmin(req, res) {
   try {
      const { page = 1, limit = 10, statut = '' } = req.query;
      const skip = (page - 1) * limit;

      let filter = {};
      if (statut) {
         filter.statut = statut; // Appliquer le filtre par statut si fourni
      }

      const dechets = await Dechet.find(filter)
         .sort({ createdAt: -1 }) // Trier par date de création décroissante
         .skip(skip)
         .limit(Number(limit))
         .populate('vendeur', 'nom email'); // Populer les informations du vendeur

      const total = await Dechet.countDocuments(filter); // Nombre total de déchets correspondant au filtre

      res.status(200).json({
         total,
         page: Number(page),
         dechets,
      });
   } catch (error) {
      console.error(
         "Erreur lors de la récupération de tous les déchets pour l'admin:",
         error.message
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la récupération des déchets',
      });
   }
}

// Fonction pour lister tous les paiements pour ladministration avec pagination
async function obtenirTousLesPaiementsAdmin(req, res) {
   try {
      const { page = 1, limit = 10 } = req.query;
      const skip = (page - 1) * limit;

      const paiements = await Paiement.find({})
         .sort({ createdAt: -1 }) // Trier par date de création décroissante
         .skip(skip)
         .limit(Number(limit))
         .populate('piece', 'typeDeDechet marque modele prix') // Populer les informations du déchet
         .populate('acheteur', 'nom email'); // Populer les informations de lacheteur

      const total = await Paiement.countDocuments(); // Nombre total de paiements

      res.status(200).json({
         total,
         page: Number(page),
         paiements,
      });
   } catch (error) {
      console.error(
         'Erreur lors de la récupération de tous les paiements pour ladmin:',
         error.message
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la récupération des paiements',
      });
   }
}

// Fonction pour vérifier (activer) un utilisateur
async function verifierUtilisateur(req, res) {
   try {
      const { id } = req.params;
      const user = await User.findById(id);

      if (!user) {
         return res.status(404).json({ message: 'Utilisateur non trouvé' });
      }

      user.verifie = true; // Marquer lutilisateur comme vérifié
      await user.save(); // Sauvegarder les modifications

      try {
         await AdminLog.create({
            admin: req.user.userId,
            action: 'Vérification utilisateur',
            description: `a vérifié lutilisateur ${user.nom} (Email: ${user.email}).`,
            cible: user._id,
            typeCible: `Utilisateur (Activité: ${user.role})`,
         });
      } catch (logError) {
         console.error(
            'Erreur lors de lenregistrement du log AdminLog (vérification utilisateur):',
            logError
         );
      }

      res.status(200).json({
         message: 'Utilisateur validé avec succès',
         user,
      });
   } catch (error) {
      console.error(
         'Erreur lors de la vérification de lutilisateur:',
         error.message
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la vérification de lutilisateur',
      });
   }
}

// Fonction pour annuler la vérification d un utilisateur
async function annulerVerificationUtilisateur(req, res) {
   try {
      const id = req.params?.id;
      const user = await User.findById(id);

      if (!user) {
         return res.status(404).json({ message: 'Utilisateur non trouvé' });
      }

      user.verifie = false; // Marquer lutilisateur comme non vérifié
      await user.save(); // Sauvegarder les modifications

      try {
         await AdminLog.create({
            admin: req.user.userId,
            action: 'Bloqué utilisateur',
            description: `a annulé la vérification de lutilisateur ${user.nom} (Email: ${user.email}).`,
            cible: user._id,
            typeCible: `Utilisateur (Activité: ${user.role})`,
         });
      } catch (logError) {
         console.error(
            'Erreur lors de lenregistrement du log AdminLog (annulation vérification utilisateur):',
            logError
         );
      }
      res.status(200).json({
         message: 'Utilisateur bloqué avec succès',
         user,
      });
   } catch (error) {
      console.error(
         'Erreur lors de lannulation de la vérification de lutilisateur:',
         error.message
      );
      res.status(500).json({
         message:
            'Erreur serveur lors de lannulation de la vérification de lutilisateur',
      });
   }
}

// Fonction pour obtenir le premier administrateur
async function obtenirPremierAdmin(req, res) {
   try {
      const firstAdmin = await User.findOne({ role: 'admin' }).sort({
         createdAt: 1,
      });
      if (!firstAdmin) {
         return res
            .status(404)
            .json({ message: 'Aucun administrateur trouvé' });
      }
      res.status(200).json(firstAdmin);
   } catch (error) {
      console.error(
         'Erreur lors de la récupération du premier administrateur:',
         error.message
      );
      res.status(500).json({
         message:
            'Erreur serveur lors de la récupération du premier administrateur',
      });
   }
}

// Fonction pour obtenir tous les logs dadministration avec pagination
async function obtenirTousLesLogsAdmin(req, res) {
   try {
      const { page = 1, limit = 10 } = req.query;
      const skip = (page - 1) * limit;

      const logs = await AdminLog.find({})
         .sort({ createdAt: -1 }) // Trier par date de création décroissante
         .skip(skip)
         .limit(Number(limit))
         .populate('admin', 'nom email'); // Populer les informations de ladministrateur

      const total = await AdminLog.countDocuments(); // Nombre total daction

      res.status(200).json({
         total,
         page: Number(page),
         logs,
      });
   } catch (error) {
      console.error(
         'Erreur lors de la récupération de tous les logs admin:',
         error.message
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la récupération des logs admin',
      });
   }
}

// Exportation de toutes les fonctions du contrôleur admin
module.exports = {
   obtenirTousLesUtilisateurs,
   supprimerUtilisateurParAdmin,
   mettreAJourUtilisateurParAdmin,
   supprimerDechetParAdmin,

   obtenirStatistiquesGlobales,
   gererStatutDechet,
   obtenirTousLesDechetAdmin,
   obtenirTousLesPaiementsAdmin,
   verifierUtilisateur,
   annulerVerificationUtilisateur,
   obtenirPremierAdmin,
   obtenirTousLesLogsAdmin,
};
