const mongoose = require('mongoose');

const committeeMemberSchema = new mongoose.Schema({
    slNo: { type: Number, required: true },
    name: { type: String, required: true },
    designation: { type: String, required: false },
    department: { type: String, required: false }
});

const itemToReplaceSchema = new mongoose.Schema({
    slNo: { type: Number, required: true },
    itemDescription: { type: String, required: true },
    location: { type: String, required: false },
    quantity: { type: Number, required: true },
    stockEntry: { type: String, required: false }
});

const afMinutesMeetingSchema = new mongoose.Schema({
    purchaseId: { type: String, required: true, unique: true },
    subject: { type: String, required: true },
    meetingDate: { type: String, required: true },
    meetingTime: { type: String, required: true },
    meetingLocation: { type: String, required: true },
    committeeMembers: { type: [committeeMemberSchema], default: [] },
    itemsToReplace: { type: [itemToReplaceSchema], default: [] },
    committeeRecommendation: { 
        type: String, 
        required: true, 
        default: 'The committee recommended that the items be replaced under buy back scheme.' 
    },
    isCompleted: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

afMinutesMeetingSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const AfMinutesMeeting = mongoose.model('AfMinutesMeeting', afMinutesMeetingSchema);

module.exports = AfMinutesMeeting;