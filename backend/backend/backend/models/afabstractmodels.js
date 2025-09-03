// models/afabstractmodels.js

const mongoose = require('mongoose');

const afAbstractSchema = new mongoose.Schema({
    purchaseId: { type: String, required: true, unique: true },
    subject: { type: String },
    vendorName: { type: String },
    totalSanctionedAmount: { type: Number },
    invoiceNo: { type: String },
    invoiceDate: { type: String },
    abstractContent: { type: String, required: true },
    isCompleted: { type: Boolean, default: false },
}, { timestamps: true });

const AfAbstract = mongoose.model('AfAbstract', afAbstractSchema, 'afabstracts');

module.exports = AfAbstract;