const Paiement = require('../models/Paiement.js');
const Dechet = require('../models/Dechet.js');
const User = require('../models/User.js');
const mongoose = require('mongoose');

/**
 * @function initierPaiement
 * @description Gère l'initiation d'un paiement pour une pièce, incluant la gestion des transactions.

 */
async function initierPaiement(req, res) {
   // Démarre une session de transaction pour garantir l'atomicité des opérations
   const session = await mongoose.startSession();
   session.startTransaction();

   try {
      // Destructuring des informations du corps de la requête
      const {
         pieceId,
         acheteurNom,
         acheteurNumero,
         acheteurVille,
         acheteurQuartier,
      } = req.body;

      // 1. Trouver le déchet et le verrouiller pour la transaction
      const dechet = await Dechet.findById(pieceId).session(session);

      // 2. Vérifier la disponibilité du déchet
      if (!dechet || dechet.statut !== 'valide') {
         await session.abortTransaction(); // Annule la transaction en cas d'indisponibilité
         session.endSession();
         return res.status(404).json({
            message: 'Déchet non trouvé ou non disponible à la vente.',
         });
      }

      // 3. Préparer les informations de l'acheteur
      // Calcul du montant par défaut: prixParKilo * poids (si présents), sinon 0
      var montantCalcule = 0;
      if (dechet.prixParKilo && dechet.poids) {
         montantCalcule = dechet.prixParKilo * dechet.poids;
      } else if (dechet.prixParKilo) {
         montantCalcule = dechet.prixParKilo;
      }

      let paiementData = {
         piece: dechet._id,
         montant: montantCalcule,
         acheteur: null, // Sera défini si l'utilisateur est connecté
         acheteurNom: '',
         acheteurNumero: '',
         acheteurVille: '',
         acheteurQuartier: '',
      };

      if (req.user && req.user.userId) {
         // Cas d'un utilisateur connecté : récupération des informations de l'utilisateur
         const connectedUser = await User.findById(req.user.userId).session(
            session
         );
         if (!connectedUser) {
            // Ne devrait pas arriver si le token est valide, mais c'est une sécurité
            await session.abortTransaction();
            session.endSession();
            return res
               .status(404)
               .json({ message: 'Utilisateur connecté non trouvé.' });
         }
         paiementData.acheteur = connectedUser._id;
         paiementData.acheteurNom = connectedUser.nom; // Le nom est requis à l'inscription
         // On peut aussi pré-remplir les autres champs s'ils existent sur le modèle User
         paiementData.acheteurNumero = connectedUser.contactTel || '';
         paiementData.acheteurVille = connectedUser.ville || '';
      } else {
         // Cas d'un utilisateur non connecté : les informations de l'acheteur sont requises dans le corps de la requête
         if (
            !acheteurNom ||
            !acheteurNumero ||
            !acheteurVille ||
            !acheteurQuartier
         ) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({
               message:
                  'Pour un achat sans compte, le nom, le numéro, la ville et le quartier sont requis.',
            });
         }
         paiementData.acheteurNom = acheteurNom;
         paiementData.acheteurNumero = acheteurNumero;
         paiementData.acheteurVille = acheteurVille;
         paiementData.acheteurQuartier = acheteurQuartier;
      }

      // 4. Créer le paiement (simulation de succès)
      // NOTE: Ici, vous intégreriez une vraie API de paiement (Stripe, etc.)
      // Pour ce projet, nous simulons un paiement réussi directement.
      paiementData.statut = 'réussi';
      const paiement = new Paiement(paiementData);
      await paiement.save({ session });

      // 5. Marquer le déchet comme vendu
      dechet.statut = 'vendu';
      await dechet.save({ session });

      // 6. Finaliser la transaction : toutes les opérations ont réussi
      await session.commitTransaction();
      session.endSession();

      res.status(201).json({
         message: 'Paiement simulé avec succès.',
         paiement,
         dechet,
      });
   } catch (error) {
      // En cas d'erreur, annuler la transaction pour annuler toutes les modifications
      await session.abortTransaction();
      session.endSession();
      console.error("Erreur lors de l'initiation du paiement:", error);
      res.status(500).json({ message: 'Erreur serveur lors du paiement.' });
   }
}

/**
 * @function getHistoriquePaiementsVendeur
 * @description Récupère l'historique des paiements pour les pièces vendues par un vendeur spécifique.

 */
async function getHistoriquePaiementsVendeur(req, res) {
   try {
      const { page = 1, limit = 10 } = req.query;
      const skip = (page - 1) * limit;

      const vendeurId = req.user.userId; // L'ID du vendeur est extrait du jeton JWT

      // 1. Trouver toutes les pièces appartenant au vendeur
      const piecesDuVendeur = await Dechet.find({ vendeur: vendeurId }).select(
         '_id'
      );
      const pieceIds = piecesDuVendeur.map((p) => p._id); // Extraire les IDs des déchets

      // 2. Trouver tous les paiements liés à ces pièces
      const paiements = await Paiement.find({ piece: { $in: pieceIds } })
         .populate({
            path: 'piece',
            select: 'categorie typeRecyclage poids unite prixParKilo images', // Sélectionner les champs pertinents du déchet
         })
         .populate({
            path: 'acheteur',
            select: 'nom email', // Sélectionner les champs pertinents de l'acheteur
         })
         .sort({ createdAt: -1 }) // Trier par date de création décroissante
         .skip(skip)
         .limit(Number(limit));

      const total = await Paiement.countDocuments({ piece: { $in: pieceIds } });

      res.status(200).json({
         total,
         page: Number(page),
         limit: Number(limit),
         paiements,
      });
   } catch (error) {
      console.error(
         "Erreur lors de la récupération de l'historique des paiements du vendeur:",
         error
      );
      res.status(500).json({
         message: "Erreur serveur lors de la récupération de l'historique.",
      });
   }
}

/**
 * @function getHistoriquePaiementsAcheteur
 * @description Récupère l'historique des paiements effectués par l'acheteur actuellement connecté.

 */
async function getHistoriquePaiementsAcheteur(req, res) {
   try {
      const { page = 1, limit = 10 } = req.query;
      const skip = (page - 1) * limit;

      const acheteurId = req.user.userId; // L'ID de l'acheteur est extrait du jeton JWT

      const paiements = await Paiement.find({ acheteur: acheteurId })
         .populate({
            path: 'piece',
            select: 'categorie typeRecyclage poids unite prixParKilo images', // Sélectionner les champs pertinents du déchet
         })
         .populate({
            path: 'vendeur', // Populer les informations du vendeur
            select: 'nom email', // Sélectionner les champs pertinents du vendeur
         })
         .sort({ createdAt: -1 }) // Trier par date de création décroissante
         .skip(skip)
         .limit(Number(limit));

      const total = await Paiement.countDocuments({ acheteur: acheteurId });

      res.status(200).json({
         total,
         page: Number(page),
         limit: Number(limit),
         paiements,
      });
   } catch (error) {
      console.error(
         "Erreur lors de la récupération de l'historique des paiements de l'acheteur:",
         error
      );
      res.status(500).json({
         message:
            "Erreur serveur lors de la récupération de l'historique de l'acheteur.",
      });
   }
}

// Exportation des fonctions du contrôleur de paiement
module.exports = {
   initierPaiement,
   getHistoriquePaiementsVendeur,
   getHistoriquePaiementsAcheteur,
};
