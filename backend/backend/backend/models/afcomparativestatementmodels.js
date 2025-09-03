const mongoose = require('mongoose');

// Schema for a single item's quote from a specific vendor
const vendorQuoteItemSchema = new mongoose.Schema({
    itemDescription: { type: String, required: true },
    ratePerUnit: { type: Number, required: false },
    amount: { type: Number, required: false },
    gstPercentage: { type: Number, required: false }, // Added GST Percentage
    gstAmount: { type: Number, required: false },      // Added GST Amount
    total: { type: Number, required: false },          // Total including GST
    make: { type: String, required: false },
    batteryMake: { type: String, required: false },
});

// Schema for a single vendor's full quotation data
const vendorComparativeDataSchema = new mongoose.Schema({
    slNo: { type: Number, required: true },
    name: { type: String, required: true },
    address: { type: String, required: true },         // Added Address
    quotedItems: { type: [vendorQuoteItemSchema], default: [] },
    warranty: { type: String, required: false },
    payment: { type: String, required: false },
    delivery: { type: String, required: false },
    validity: { type: String, required: false },
    gstNo: { type: String, required: false },
    levels: { type: String, required: false },
    // Calculated totals for this vendor
    totalA: { type: Number, default: 0 },
    totalB: { type: Number, default: 0 },
    netValue: { type: Number, default: 0 },
});

const afComparativeStatementSchema = new mongoose.Schema({
    purchaseId: { type: String, required: true, unique: true },
    subject: { type: String, required: true },
    itemsForComparison: [{
        description: { type: String, required: true },
        quantity: { type: Number, required: true }
    }],
    vendorsQuotes: { type: [vendorComparativeDataSchema], default: [] },
    overallBuyBackValue: { type: Number, default: 0 },
    recommendationText: { type: String, required: false },
    isCompleted: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

afComparativeStatementSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const AfComparativeStatement = mongoose.model('AfComparativeStatement', afComparativeStatementSchema);

module.exports = AfComparativeStatement;