const mongoose = require('mongoose');

const enquiryItemSchema = new mongoose.Schema({
    description: { type: String, required: true },
    quantity: { type: Number, required: true },
});

const enquiryVendorSchema = new mongoose.Schema({
    slNo: { type: Number, required: true },
    name: { type: String, required: true },
    address: { type: String, required: true },
});


const afEnquiryFormSchema = new mongoose.Schema({
    purchaseId: { type: String, required: true, unique: true },
    lrNo: { type: String, required: false },
    enquiryDate: { type: String, required: true },
    quotationDueDate: { type: String, required: true },
    
    // ADDED: New fields to store the head's information
    headName: { type: String, required: true },
    headDesignation: { type: String, required: true },

    subject: { type: String, required: true },
    itemsForQuotation: { type: [enquiryItemSchema], default: [] },
    vendorsForEnquiry: { type: [enquiryVendorSchema], default: [] },
    isCompleted: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

// Pre-save hook to update the 'updatedAt' timestamp
afEnquiryFormSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const AfEnquiryForm = mongoose.model('AfEnquiryForm', afEnquiryFormSchema);

module.exports = AfEnquiryForm;