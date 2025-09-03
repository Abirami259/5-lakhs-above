// File: /models/afclaimbillmodels_step13.js

const mongoose = require('mongoose');

// Schema based on your bfclaimbillmodels.js file
const afClaimBillStep13Schema = new mongoose.Schema({
  purchaseId: { type: String, required: true, unique: true },
  month: { type: String, required: true },
  auBillNo: { type: String, required: false },
  headOfAccount: { type: String, required: true },
  hodsSanctionProcNo: { type: String, required: true },
  supplyOrderNoAndDate: { type: String, required: true },
  invoiceNoAndDate: { type: String, required: true },
  detailsOfClaim: { type: String, required: true },
  nameOfTheFirm: { type: String, required: true },
  amount: { type: Number, required: true },
  amountInWords: { type: String, required: true },
  nameOfThePayee: { type: String, required: true },
  appropriation: { type: Number, required: true },
  amountSpendSoFar: { type: Number, required: true },
  balanceAmount: { type: Number, required: true },
  status: { type: String, enum: ['draft', 'submitted'], default: 'draft' },
}, { timestamps: true });

const AfClaimbill_Step13 = mongoose.model('AfClaimbill_Step13', afClaimBillStep13Schema, 'afclaimbills_step13');

module.exports = AfClaimbill_Step13;