// File: /models/afstackentrymodels.js

const mongoose = require('mongoose');

const afstackentrySchema = new mongoose.Schema({
  purchaseId: { type: String, required: true, unique: true },
  mhNo: { type: String, required: true },
  procsNo: { type: String, required: true },
  procsDate: { type: Date, required: true },
  subject: { type: String, required: true },
  sanctionedAmount: { type: Number, required: true },
  sanctionedAmountInWords: { type: String, required: true },
  stockRegisterPageNo: { type: String, required: true },
  stockRegisterVolNo: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['draft', 'submitted'], default: 'draft' },
}, { timestamps: true });

const AfStackentry = mongoose.model('AfStackentry', afstackentrySchema, 'afstackentry');

module.exports = AfStackentry;