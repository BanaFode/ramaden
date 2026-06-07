const CollecteRequest = require('../models/CollecteRequest');
const Dechet = require('../models/Dechet');
const User = require('../models/User');

async function creerDemandeCollecte(req, res) {
   try {
      const dechetId = req.params.id;
      const userId = req.user.userId;
      const { message, adresseCollecte, dateCollecteProposee } = req.body || {};

      const dechet = await Dechet.findById(dechetId);
      if (!dechet) {
         return res.status(404).json({ message: 'Déchet introuvable' });
      }

      const collecte = new CollecteRequest({
         dechet: dechetId,
         demandeur: userId,
         message: message || '',
         adresseCollecte: adresseCollecte || dechet.adresseCollecte || '',
         dateCollecteProposee: dateCollecteProposee || null,
         statut: 'en_attente',
      });

      await collecte.save();

      res.status(201).json({ message: 'Demande de collecte créée', collecte });
   } catch (error) {
      console.error('Erreur création demande collecte:', error.message);
      res.status(500).json({
         message: 'Erreur serveur lors de la création de la demande',
      });
   }
}

async function getMesDemandes(req, res) {
   try {
      const userId = req.user.userId;
      const demandes = await CollecteRequest.find({ demandeur: userId })
         .sort({ createdAt: -1 })
         .populate(
            'dechet',
            'categorie typeRecyclage poids unite prixParKilo vendeur'
         )
         .populate('demandeur', 'nom email');

      res.status(200).json({ total: demandes.length, demandes });
   } catch (error) {
      console.error('Erreur récupération demandes utilisateur:', error.message);
      res.status(500).json({
         message: 'Erreur serveur lors de la récupération des demandes',
      });
   }
}

async function getDemandesPourVendeur(req, res) {
   try {
      const userId = req.user.userId;
      // trouver déchets du vendeur
      const mesDechets = await Dechet.find({ vendeur: userId }).select('_id');
      const dechetIds = mesDechets.map(function (d) {
         return d._id;
      });

      const demandes = await CollecteRequest.find({
         dechet: { $in: dechetIds },
      })
         .sort({ createdAt: -1 })
         .populate('dechet', 'categorie typeRecyclage poids unite prixParKilo')
         .populate('demandeur', 'nom email contactTel');

      res.status(200).json({ total: demandes.length, demandes });
   } catch (error) {
      console.error('Erreur récupération demandes vendeur:', error.message);
      res.status(500).json({
         message: 'Erreur serveur lors de la récupération des demandes',
      });
   }
}

async function updateStatutDemande(req, res) {
   try {
      const id = req.params.id;
      const { statut } = req.body;
      if (!['en_attente', 'accepte', 'refuse'].includes(statut)) {
         return res.status(400).json({ message: 'Statut invalide' });
      }

      const collecte = await CollecteRequest.findById(id).populate('dechet');
      if (!collecte) {
         return res.status(404).json({ message: 'Demande introuvable' });
      }

      // Autorisation: seul le vendeur du déchet ou admin peut changer le statut
      if (req.user.role !== 'admin') {
         const vendeurId = collecte.dechet.vendeur.toString();
         if (vendeurId !== req.user.userId) {
            return res.status(403).json({ message: 'Accès refusé' });
         }
      }

      collecte.statut = statut;

      // Lorsque la demande est acceptée, on marque aussi le déchet comme récupéré.
      if (statut === 'accepte' && collecte.dechet) {
         const dechet = await Dechet.findById(collecte.dechet._id);
         if (dechet && dechet.statut !== 'collecté') {
            dechet.statut = 'collecté';
            await dechet.save();
            collecte.dechet = dechet;
         }
      }

      await collecte.save();

      res.status(200).json({ message: 'Statut mis à jour', collecte });
   } catch (error) {
      console.error('Erreur mise à jour statut demande:', error.message);
      res.status(500).json({
         message: 'Erreur serveur lors de la mise à jour du statut',
      });
   }
}

module.exports = {
   creerDemandeCollecte,
   getMesDemandes,
   getDemandesPourVendeur,
   updateStatutDemande,
};
