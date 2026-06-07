const mongoose = require('mongoose');
const Dechet = require('../models/Dechet');
const fs = require('fs').promises;
const path = require('path');
const User = require('../models/User');

const lastViewIncrement = new Map();
const COOLDOWN_PERIOD = 500; // ms

async function listesDechets(req, res) {
   try {
      const {
         categorie,
         typeRecyclage,
         ville,
         minPrix,
         maxPrix,
         q,
         page = 1,
         limit = 10,
      } = req.query;

      const filter = {};
      if (categorie) filter.categorie = categorie;
      if (typeRecyclage) filter.typeRecyclage = typeRecyclage;
      if (ville) filter.ville = ville;

      if (minPrix || maxPrix) {
         filter.prixParKilo = {};
         if (minPrix) filter.prixParKilo.$gte = Number(minPrix);
         if (maxPrix) filter.prixParKilo.$lte = Number(maxPrix);
      }

      // Afficher uniquement les déchets validés (sauf accès propriétaire/admin)
      filter.statut = 'valide';

      if (q) {
         filter.$or = [
            { description: { $regex: q, $options: 'i' } },
            { ville: { $regex: q, $options: 'i' } },
            { categorie: { $regex: q, $options: 'i' } },
            { typeRecyclage: { $regex: q, $options: 'i' } },
         ];
      }

      const skip = (page - 1) * limit;

      const dechets = await Dechet.find(filter)
         .sort({ createdAt: -1 })
         .skip(skip)
         .limit(Number(limit))
         .populate('vendeur', 'nom contactTel contactWhatsapp ville');

      const total = await Dechet.countDocuments(filter);

      res.status(200).json({
         total,
         page: Number(page),
         limit: Number(limit),
         dechets,
      });
   } catch (error) {
      console.error(
         'Erreur lors de la récupération des déchets:',
         error.message
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la récupération des déchets',
      });
   }
}

async function detailDechet(req, res) {
   try {
      const dechet = await Dechet.findById(req.params.id).populate(
         'vendeur',
         'nom contactTel contactWhatsapp ville'
      );

      if (!dechet) {
         return res.status(404).json({ message: 'Déchet non trouvé' });
      }

      const isOwner =
         req.user && dechet.vendeur && dechet.vendeur.equals(req.user.userId);
      const isAdmin = req.user && req.user.role === 'admin';

      if (dechet.statut !== 'valide' && !isOwner && !isAdmin) {
         return res.status(404).json({ message: 'Déchet non accessible' });
      }

      const dechetId = req.params.id;
      const now = Date.now();
      const lastIncrementTime = lastViewIncrement.get(dechetId) || 0;

      if (!isOwner && now - lastIncrementTime > COOLDOWN_PERIOD) {
         dechet.vues += 1;
         await dechet.save();
         lastViewIncrement.set(dechetId, now);
      }

      res.status(200).json(dechet);
   } catch (error) {
      console.error(
         'Erreur lors de la récupération des détails du déchet:',
         error.message
      );
      res.status(500).json({
         message:
            'Erreur serveur lors de la récupération des détails du déchet',
      });
   }
}

async function ajouterDechet(req, res) {
   try {
      const user = await User.findById(req.user.userId);
      if (!user) {
         return res.status(404).json({ message: 'Utilisateur introuvable' });
      }

      const {
         categorie,
         poids,
         unite,
         prixParKilo,
         disponibilite,
         typeRecyclage,
         description,
         ville,
         adresseCollecte,
      } = req.body || {};

      const images = req.files ? req.files.map((file) => file.filename) : [];

      const newDechet = new Dechet({
         categorie,
         poids,
         unite,
         prixParKilo,
         disponibilite,
         typeRecyclage,
         description,
         ville,
         adresseCollecte,
         images,
         vendeur: req.user.userId,
         statut: 'en_attente',
      });

      await newDechet.save();

      res.status(201).json({
         message: 'Déchet créé, en attente de validation',
         dechet: newDechet,
      });
   } catch (error) {
      if (error.name === 'ValidationError') {
         const errors = Object.values(error.errors).map((err) => err.message);
         return res.status(400).json({
            message: 'Erreur de validation lors de la création du déchet.',
            errors: errors,
         });
      }
      console.error("Erreur lors de l'ajout de déchets:", error.message);
      res.status(500).json({
         message: 'Erreur serveur lors de la création du déchet.',
      });
   }
}

async function modifierDechet(req, res) {
   try {
      const dechet = await Dechet.findById(req.params.id);
      if (!dechet) {
         return res.status(404).json({ message: 'Déchet non trouvé' });
      }

      if (!dechet.vendeur || dechet.vendeur.toString() !== req.user.userId) {
         return res.status(403).json({
            message:
               'Accès refusé : vous n’êtes pas le propriétaire de ce déchet.',
         });
      }

      const {
         categorie,
         poids,
         unite,
         prixParKilo,
         disponibilite,
         typeRecyclage,
         description,
         ville,
         adresseCollecte,
      } = req.body || {};

      if (categorie) dechet.categorie = categorie;
      if (poids) dechet.poids = poids;
      if (unite) dechet.unite = unite;
      if (prixParKilo !== undefined) dechet.prixParKilo = prixParKilo;
      if (disponibilite) dechet.disponibilite = disponibilite;
      if (typeRecyclage !== undefined) dechet.typeRecyclage = typeRecyclage;
      if (description !== undefined) dechet.description = description;
      if (ville) dechet.ville = ville;
      if (adresseCollecte) dechet.adresseCollecte = adresseCollecte;

      if (req.files && req.files.length > 0) {
         // Supprimer anciennes images
         if (dechet.images && dechet.images.length > 0) {
            const deletePromises = dechet.images.map(async (imageName) => {
               const imagePath = path.join(
                  __dirname,
                  '..',
                  'uploads',
                  'dechet_images',
                  imageName
               );
               try {
                  await fs.unlink(imagePath);
               } catch (err) {
                  console.error(
                     `Erreur lors de la suppression de l'image ${imagePath}:`,
                     err
                  );
               }
            });
            await Promise.all(deletePromises);
         }
         dechet.images = req.files.map((file) => file.filename);
      }

      await dechet.save();

      res.status(200).json({
         message: 'Déchet mis à jour avec succès',
         dechet,
      });
   } catch (error) {
      if (error.name === 'ValidationError') {
         const errors = Object.values(error.errors).map((err) => err.message);
         return res.status(400).json({
            message: 'Erreur de validation lors de la mise à jour du déchet.',
            errors,
         });
      }
      console.error('Erreur lors de la modification du déchet:', error.message);
      res.status(500).json({
         message: 'Erreur serveur lors de la modification du déchet.',
      });
   }
}

async function supprimerDechet(req, res) {
   try {
      const dechet = await Dechet.findById(req.params.id);
      if (!dechet) {
         return res.status(404).json({ message: 'Déchet non trouvé' });
      }

      if (!dechet.vendeur || dechet.vendeur.toString() !== req.user.userId) {
         return res.status(403).json({
            message:
               'Accès refusé : vous n’êtes pas le propriétaire de ce déchet.',
         });
      }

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
                  `Erreur lors de la suppression de l'image ${imagePath}:`,
                  err
               );
            });
         });
         await Promise.all(deletePromises);
      }

      await dechet.deleteOne();

      res.status(200).json({
         message: 'Déchet et images associées supprimés avec succès',
      });
   } catch (error) {
      console.error('Erreur lors de la suppression du déchet:', error.message);
      res.status(500).json({
         message: 'Erreur serveur lors de la suppression du déchet.',
      });
   }
}

async function getMesAnnonces(req, res) {
   try {
      const userId = req.user.userId;
      const { page = 1, limit = 10 } = req.query;
      const skip = (page - 1) * limit;

      const dechets = await Dechet.find({ vendeur: userId })
         .sort({ createdAt: -1 })
         .skip(skip)
         .limit(Number(limit))
         .populate('vendeur', 'nom contactTel contactWhatsapp ville');

      const total = await Dechet.countDocuments({ vendeur: userId });

      res.status(200).json({
         total,
         page: Number(page),
         limit: Number(limit),
         dechets,
      });
   } catch (error) {
      console.error(
         'Erreur lors de la récupération de vos annonces:',
         error.message
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la récupération de vos annonces.',
      });
   }
}

async function getCategories(req, res) {
   try {
      const categories = await Dechet.distinct('categorie');
      res.status(200).json({ categories, total: categories.length });
   } catch (error) {
      console.error(
         'Erreur lors de la récupération des catégories:',
         error.message
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la récupération des catégories.',
      });
   }
}

async function getUserDechetStats(req, res) {
   try {
      const userId = req.user.userId;

      const [
         totalAnnonces,
         totalVuesResult,
         statsParStatut,
         topAnnonces,
         totalRevenueResult,
      ] = await Promise.all([
         Dechet.countDocuments({ vendeur: userId }),
         Dechet.aggregate([
            { $match: { vendeur: new mongoose.Types.ObjectId(userId) } },
            { $group: { _id: null, totalVues: { $sum: '$vues' } } },
         ]),
         Dechet.aggregate([
            { $match: { vendeur: new mongoose.Types.ObjectId(userId) } },
            { $group: { _id: '$statut', count: { $sum: 1 } } },
         ]),
         Dechet.find({ vendeur: userId })
            .sort({ vues: -1 })
            .limit(5)
            .select(
               'categorie poids unite prixParKilo disponibilite typeRecyclage vues statut'
            ),
         Dechet.aggregate([
            {
               $match: {
                  vendeur: new mongoose.Types.ObjectId(userId),
                  statut: 'vendu',
               },
            },
            { $group: { _id: null, total: { $sum: '$prixParKilo' } } },
         ]),
      ]);

      const totalVues =
         totalVuesResult.length > 0 ? totalVuesResult[0].totalVues : 0;
      const totalRevenue =
         totalRevenueResult.length > 0 ? totalRevenueResult[0].total : 0;

      const statsParStatutFormatted = statsParStatut.reduce(function (
         acc,
         item
      ) {
         acc[item._id] = item.count;
         return acc;
      }, {});

      res.status(200).json({
         totalAnnonces,
         totalVues,
         statsParStatut: statsParStatutFormatted,
         topAnnonces,
         totalRevenue,
      });
   } catch (error) {
      console.error(
         "Erreur lors de la récupération des statistiques de l'utilisateur:",
         error.message
      );
      res.status(500).json({
         message: 'Erreur serveur lors de la récupération de vos statistiques.',
      });
   }
}

module.exports = {
   listesDechets,
   detailDechet,
   ajouterDechet,
   modifierDechet,
   supprimerDechet,
   getMesAnnonces,
   getCategories,
   getUserDechetStats,
};
