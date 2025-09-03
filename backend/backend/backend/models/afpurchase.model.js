// models/afpurchase.model.js
const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema({
  purchaseId: {
    type: String,
    required: true,
    unique: true,
  },
  itemName: {
    type: String,
    required: true,
  },
  isBuyBack: {
    type: Boolean,
    default: false,
  },
  estimatedCost: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
  },
  requestedBy: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    default: 'In Progress',
  },
  // --- THIS IS THE CORRECTED SECTION ---
  currentStep: {
    type: Number,
    required: true,
    default: 1,
    min: [1, 'Step must be at least 1'],
    max: [14, 'Invalid currentStep. Must be between 1 and 14.']
  },
  totalSteps: {
    type: Number,
    required: true,
    default: 14 // Set the default to 14
  },
  // --- END OF CORRECTED SECTION ---
  workflowStage: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

purchaseSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

const Purchase = mongoose.model('Purchase', purchaseSchema, 'purchases');

module.exports = Purchase;