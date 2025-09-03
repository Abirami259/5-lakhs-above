const mongoose = require('mongoose');

const supplyOrderItemSchema = new mongoose.Schema({
    slNo: Number,
    itemDescription: String,
    quantity: String,
    ratePerUnit: Number,
    amount: Number,
});

const afSupplyOrderSchema = new mongoose.Schema({
    purchaseId: { type: String, required: true, unique: true },
    workOrderNo: { type: String, required: true },
    workOrderDate: { type: String, required: true },
    vendorName: { type: String, required: true },
    vendorAddress: { type: String, required: true },
    subject: { type: String, required: true },
    refDetails: { type: String, required: true },
    items: [supplyOrderItemSchema],
    gstDetails: [{
        description: String,
        amount: Number,
    }],
    totalAmount: { type: Number, required: true },
    buyBackDetails: {
        itemDescription: String,
        quantity: String,
        ratePerUnit: Number,
        amount: Number,
    },
    netTotal: { type: Number, required: true },
    isCompleted: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

afSupplyOrderSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const AfSupplyOrder = mongoose.model('AfSupplyOrder', afSupplyOrderSchema);

module.exports = AfSupplyOrder;