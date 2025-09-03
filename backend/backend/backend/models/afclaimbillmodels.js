const mongoose = require('mongoose');

const claimBillItemSchema = new mongoose.Schema({
    slNo: Number,
    itemDescription: String,
    quantity: String,
    ratePerUnit: Number,
    amount: Number,
    gst: Number,
});

const afClaimBillSchema = new mongoose.Schema({
    purchaseId: { type: String, required: true, unique: true },
    lrNo: { type: String, required: true },
    date: { type: String, required: true },
    subject: { type: String, required: true },
    vendorName: { type: String, required: true },
    vendorAddress: { type: String, required: true },
    sanctionProcNo: { type: String, required: true },
    sanctionDate: { type: String, required: true },
    purchaseOrderNo: { type: String, required: true },
    purchaseOrderDate: { type: String, required: true },
    invoiceNo: { type: String, required: true },
    invoiceDate: { type: String, required: true },
    items: [claimBillItemSchema],
    totalAmount: { type: Number, required: true },
    hsnCode: { type: String, required: false },
    isCompleted: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

afClaimBillSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const AfClaimBill = mongoose.model('AfClaimBill', afClaimBillSchema);

module.exports = AfClaimBill;