const mongoose = require('mongoose');

const afSanctionSchema = new mongoose.Schema({
    purchaseId: { type: String, required: true, unique: true },
    procsNo: { type: String, required: true },
    procsDate: { type: String, required: true },
    subject: { type: String, required: true },
    totalSanctionedAmount: { type: Number, required: true },
    vendorName: { type: String, required: true },
    vendorAddress: { type: String, required: false },
    headOfAccount: { type: String, required: true },
    budgetAllotment: { type: Number, required: true },
    amountIncurred: { type: Number, required: true },
    balanceAmount: { type: Number, required: true },
    sanctionRegisterSlNo: { type: Number, required: false },
    sanctionRegisterPageNo: { type: Number, required: false },
    sanctionRegisterYear: { type: String, required: false },
    isCompleted: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

afSanctionSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const AfSanction = mongoose.model('AfSanction', afSanctionSchema);

module.exports = AfSanction;