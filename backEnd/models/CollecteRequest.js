const mongoose = require('mongoose');

const collecteRequestSchema = new mongoose.Schema(
   {
      dechet: {
         type: mongoose.Schema.Types.ObjectId,
         ref: 'Dechet',
         required: true,
      },
      demandeur: {
         type: mongoose.Schema.Types.ObjectId,
         ref: 'User',
         required: true,
      },
      message: {
         type: String,
         trim: true,
         default: '',
      },
      adresseCollecte: {
         type: String,
         trim: true,
         default: '',
      },
      dateCollecteProposee: {
         type: Date,
         required: false,
      },
      statut: {
         type: String,
         enum: ['en_attente', 'accepte', 'refuse'],
         default: 'en_attente',
      },
   },
   { timestamps: true }
);

module.exports = mongoose.model('CollecteRequest', collecteRequestSchema);
