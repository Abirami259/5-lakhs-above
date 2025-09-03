const mongoose = require('mongoose');

const afAuditRemarkSchema = new mongoose.Schema({
    purchaseId: { type: String, required: true, unique: true },
    lrNo: { type: String, required: true },
    date: { type: String, required: true },
    subject: { type: String, required: true },
    refDetails: { type: String, required: true },
    totalCost: { type: Number, required: true },
    vendorName: { type: String, required: true },
    vendorAddress: { type: String, required: true },
    enclosedDocuments: { type: String, default: 'Purchase File' },
    isCompleted: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

afAuditRemarkSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const AfAuditRemark = mongoose.model('AfAuditRemark', afAuditRemarkSchema);

module.exports = AfAuditRemark;