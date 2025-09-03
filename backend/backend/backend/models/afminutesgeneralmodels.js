const mongoose = require('mongoose');

const purchaseCommitteeMemberSchema = new mongoose.Schema({
    name: { type: String, required: true },
    designation: { type: String, required: false },
});

const itemDiscussedSchema = new mongoose.Schema({
    itemDescription: { type: String, required: true },
    quantity: { type: Number, required: true },
});

const afMinutesGeneralSchema = new mongoose.Schema({
    purchaseId: {
        type: String,
        required: true,
        unique: true,
    },
    minutesDate: {
        type: String,
        required: true,
    },
    meetingTimeFromPrevStep: {
        type: String,
        required: true,
    },
    meetingLocationFromPrevStep: {
        type: String,
        required: true,
    },
    committeeMembers: {
        type: [purchaseCommitteeMemberSchema],
        default: []
    },
    refTechnicalMeetingDate: {
        type: String,
        required: true,
    },
    firmsComparedCount: {
        type: Number,
        required: true,
    },
    itemsDiscussed: {
        type: [itemDiscussedSchema],
        default: []
    },
    recommendedVendorName: {
        type: String,
        required: true,
    },
    recommendedVendorAddress: {
        type: String,
        required: true,
    },
    recommendedAmount: {
        type: Number,
        required: true,
    },
    budgetAllotted: {
        type: Number,
        required: true,
    },
    amountIncurred: {
        type: Number,
        required: true,
    },
    balanceAmount: {
        type: Number,
        required: true,
    },
    headOfAccount: {
        type: String,
        required: true,
    },
    subject: {
        type: String,
        required: true,
    },
    isCompleted: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });

const AfMinutesGeneral = mongoose.model('AfMinutesGeneral', afMinutesGeneralSchema, 'afminutesgeneral');

module.exports = AfMinutesGeneral;