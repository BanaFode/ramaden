const mongoose = require('mongoose');
const Message = require('../models/Message.js');
const Dechet = require('../models/Dechet.js');
const envoyerEmail = require('../config/email.js');

module.exports = (io) => {
   /**
    * @function envoyerMessage
    * @description Permet à un utilisateur d'envoyer un message à un vendeur concernant une pièce spécifique.
    * @param {Object} req - L'objet de requête Express, contenant pieceId, message dans le corps et userId de l'expéditeur.
    * @param {Object} res - L'objet de réponse Express.
    */
   async function envoyerMessage(req, res) {
      try {
         const { pieceId, message, destinataire, tempId } = req.body;
         const expediteurId = req.user.userId; // L'ID de l'expéditeur est extrait du jeton JWT

         // Recherche du déchet pour obtenir l'ID du vendeur
         const dechet = await Dechet.findById(pieceId);
         if (!dechet) {
            return res.status(404).json({ message: 'Déchet non trouvé.' });
         }

         // Création d'une nouvelle instance de message
         const nouveauMessage = new Message({
            expediteur: expediteurId,
            destinataire: destinataire,
            piece: pieceId,
            message: message,
         });

         // Sauvegarde du message dans la base de données
         await nouveauMessage.save();

         const populatedMessage = await Message.findById(nouveauMessage._id)
            .populate('expediteur', 'nom profileImage')
            .populate('destinataire', 'nom profileImage')
            .populate('piece', 'categorie typeRecyclage images');

         // Émission de l'événement de socket au destinataire et à l'expéditeur
         io.to(destinataire.toString()).emit('nouveauMessage', {
            ...populatedMessage.toObject(),
            tempId,
         });
         io.to(expediteurId.toString()).emit('nouveauMessage', {
            ...populatedMessage.toObject(),
            tempId,
         });

         res.status(201).json({
            message: 'Message envoyé avec succès.',
            data: { ...populatedMessage.toObject(), tempId },
         });
      } catch (error) {
         console.error("Erreur lors de l'envoi du message:", error.message);
         res.status(500).json({
            message: "Erreur serveur lors de l'envoi du message.",
         });
      }
   }

   /**
    * @function listerMessagesRecus
    * @description Liste tous les messages reçus par l'utilisateur actuellement connecté.
    * @param {Object} req - L'objet de requête Express, contenant userId du destinataire.
    * @param {Object} res - L'objet de réponse Express.
    */
   async function listerMessagesRecus(req, res) {
      try {
         const { page = 1, limit = 10 } = req.query;
         const skip = (page - 1) * limit;

         // Recherche des messages où l'utilisateur connecté est le destinataire
         const messages = await Message.find({ destinataire: req.user.userId })
            .populate('expediteur', 'nom profileImage') // Populer les informations de l'expéditeur (nom, profileImage)
            .populate('piece', 'categorie typeRecyclage images') // Populer les informations du déchet
            .sort({ createdAt: -1 }) // Trier par date de création décroissante (les plus récents en premier)
            .skip(skip)
            .limit(Number(limit));

         const total = await Message.countDocuments({
            destinataire: req.user.userId,
         });

         res.status(200).json({
            total,
            page: Number(page),
            limit: Number(limit),
            messages,
         });
      } catch (error) {
         console.error(
            'Erreur lors de la récupération des messages reçus:',
            error.message
         );
         res.status(500).json({
            message: 'Erreur serveur lors de la récupération des messages.',
         });
      }
   }

   /**
    * @function listerMessagesEnvoyes
    * @description Liste tous les messages envoyés par l'utilisateur actuellement connecté.
    * @param {Object} req - L'objet de requête Express, contenant userId de l'expéditeur.
    * @param {Object} res - L'objet de réponse Express.
    */
   async function listerMessagesEnvoyes(req, res) {
      try {
         const { page = 1, limit = 10 } = req.query;
         const skip = (page - 1) * limit;

         // Recherche des messages où l'utilisateur connecté est l'expéditeur
         const messages = await Message.find({ expediteur: req.user.userId })
            .populate('destinataire', 'nom profileImage') // Populer les informations du destinataire (nom, profileImage)
            .populate('piece', 'categorie typeRecyclage images') // Populer les informations du déchet
            .sort({ createdAt: -1 }) // Trier par date de création décroissante (les plus récents en premier)
            .skip(skip)
            .limit(Number(limit));

         const total = await Message.countDocuments({
            expediteur: req.user.userId,
         });

         res.status(200).json({
            total,
            page: Number(page),
            limit: Number(limit),
            messages,
         });
      } catch (error) {
         console.error(
            'Erreur lors de la récupération des messages envoyés:',
            error.message
         );
         res.status(500).json({
            message:
               'Erreur serveur lors de la récupération des messages envoyés.',
         });
      }
   }

   async function listerConversations(req, res) {
      try {
         const userId = req.user.userId;

         const conversations = await Message.aggregate([
            {
               $match: {
                  $or: [
                     { expediteur: new mongoose.Types.ObjectId(userId) },
                     { destinataire: new mongoose.Types.ObjectId(userId) },
                  ],
               },
            },
            {
               $sort: { createdAt: -1 },
            },
            {
               $group: {
                  _id: {
                     piece: '$piece',
                     user1: { $min: ['$expediteur', '$destinataire'] },
                     user2: { $max: ['$expediteur', '$destinataire'] },
                  },
                  lastMessage: { $first: '$ROOT' },
               },
            },
            {
               $lookup: {
                  from: 'users',
                  localField: '_id.user1',
                  foreignField: '_id',
                  as: 'user1_info',
               },
            },
            {
               $lookup: {
                  from: 'users',
                  localField: '_id.user2',
                  foreignField: '_id',
                  as: 'user2_info',
               },
            },
            {
               $lookup: {
                  from: 'dechets',
                  localField: '_id.piece',
                  foreignField: '_id',
                  as: 'piece_info',
               },
            },
            {
               $unwind: '$user1_info',
            },
            {
               $unwind: '$user2_info',
            },
            {
               $unwind: '$piece_info',
            },
            {
               $project: {
                  _id: 0,
                  conversationId: {
                     $concat: [
                        { $toString: '$_id.piece' },
                        '_',
                        { $toString: '$_id.user1' },
                        '_',
                        { $toString: '$_id.user2' },
                     ],
                  },
                  lastMessage: {
                     _id: '$lastMessage._id',
                     message: '$lastMessage.message',
                     createdAt: '$lastMessage.createdAt',
                     expediteur: '$lastMessage.expediteur',
                  },
                  piece: {
                     _id: '$piece_info._id',
                     categorie: '$piece_info.categorie',
                     typeRecyclage: '$piece_info.typeRecyclage',
                     images: '$piece_info.images',
                  },
                  otherUser: {
                     $cond: {
                        if: {
                           $eq: [
                              '$user1_info._id',
                              new mongoose.Types.ObjectId(userId),
                           ],
                        },
                        then: {
                           _id: '$user2_info._id',
                           nom: '$user2_info.nom',
                           profileImage: '$user2_info.profileImage',
                        },
                        else: {
                           _id: '$user1_info._id',
                           nom: '$user1_info.nom',
                           profileImage: '$user1_info.profileImage',
                        },
                     },
                  },
               },
            },
            {
               $sort: { 'lastMessage.createdAt': -1 },
            },
         ]);

         res.status(200).json(conversations);
      } catch (error) {
         console.error(
            'Erreur lors de la récupération des conversations:',
            error.message
         );
         res.status(500).json({
            message:
               'Erreur serveur lors de la récupération des conversations.',
         });
      }
   }

   async function getConversationMessages(req, res) {
      try {
         const { otherUserId, pieceId } = req.params;
         const userId = req.user.userId;
         const { page = 1, limit = 20 } = req.query; // Default limit to 20 messages per page
         const skip = (page - 1) * limit;

         console.log('DEBUG: getConversationMessages called.');
         console.log(`  Current User ID: ${userId}`);
         console.log(`  Other User ID: ${otherUserId}`);
         console.log(`  Piece ID: ${pieceId}`);

         const query = {
            piece: pieceId,
            $or: [
               { expediteur: userId, destinataire: otherUserId },
               { expediteur: otherUserId, destinataire: userId },
            ],
         };

         const messages = await Message.find(query)
            .populate('expediteur', 'nom profileImage') // Populate profileImage as well
            .populate('destinataire', 'nom profileImage') // Populate profileImage as well
            .sort({ createdAt: 'desc' }) // Sort by descending to get latest messages first for pagination
            .skip(skip)
            .limit(Number(limit));

         const total = await Message.countDocuments(query);

         // Reverse the order for display on frontend (oldest first)
         const orderedMessages = messages.reverse();

         console.log(`  Found ${messages.length} messages for conversation.`);

         res.status(200).json({
            total,
            page: Number(page),
            limit: Number(limit),
            messages: orderedMessages,
         });
      } catch (error) {
         console.error(
            'Erreur lors de la récupération des messages de la conversation:',
            error.message
         );
         res.status(500).json({
            message: 'Erreur serveur lors de la récupération des messages.',
         });
      }
   }

   /**
    * @function contactMessage
    * @description Envoie un message depuis le formulaire de contact à l\'administrateur.
    * @param {Object} req - L\'objet de requête Express, contenant name, email, subject, message.
    * @param {Object} res - L\'objet de réponse Express.
    */
   async function contactMessage(req, res) {
      try {
         const { name, email, subject, message } = req.body;

         if (!name || !email || !subject || !message) {
            return res
               .status(400)
               .json({ message: 'Veuillez remplir tous les champs.' });
         }

         const emailAdmin = process.env.EMAIL_USER;
         const sujetEmail = `Message de contact: ${subject}`;
         const htmlContenu = `
               <h1>Nouveau message de contact</h1>
               <p><strong>Nom:</strong> ${name}</p>
               <p><strong>Email:</strong> ${email}</p>
               <p><strong>Sujet:</strong> ${subject}</p>
               <p><strong>Message:</strong></p>
               <p>${message}</p>
           `;

         await envoyerEmail(emailAdmin, sujetEmail, htmlContenu);

         res.status(200).json({ message: 'Message envoyé avec succès.' });
      } catch (error) {
         console.error(
            "Erreur lors de l'envoi du message de contact:",
            error.message
         );
         res.status(500).json({
            message: "Erreur serveur lors de l'envoi du message.",
         });
      }
   }

   return {
      envoyerMessage,
      listerMessagesRecus,
      listerMessagesEnvoyes,
      contactMessage,
      listerConversations,
      getConversationMessages,
   };
};
