// File: /models/afstep14models.js

const mongoose = require('mongoose');

const afStep14Schema = new mongoose.Schema({
    purchaseId: { type: String, required: true, unique: true },
    auditorName: { type: String, default: '' },
    auditDate: { type: String, required: true },
    auditRemarks: { type: String, default: '' },
    status: { type: String, enum: ['Pending', 'Approved', 'Query Raised'], default: 'Pending' },
    isCompleted: { type: Boolean, default: false },
}, { timestamps: true });

const AfStep14 = mongoose.model('AfStep14', afStep14Schema, 'afstep14');

module.exports = AfStep14;