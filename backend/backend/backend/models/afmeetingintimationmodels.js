const mongoose = require('mongoose');

const meetingAttendeeSchema = new mongoose.Schema({
    slNo: { type: Number, required: true }, // Added slNo to schema
    name: { type: String, required: true },
    designation: { type: String, required: false },
    department: { type: String, required: false },
});

const afMeetingIntimationSchema = new mongoose.Schema({
    purchaseId: { type: String, required: true, unique: true },
    
    // Only user-inputted dynamic fields for this step
    meetingDate: { type: String, required: true },
    meetingTime: { type: String, required: true },
    
    attendees: { type: [meetingAttendeeSchema], default: [] }, // User input attendees
    
    isCompleted: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

// Pre-save hook to update the 'updatedAt' timestamp
afMeetingIntimationSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const AfMeetingIntimation = mongoose.model('AfMeetingIntimation', afMeetingIntimationSchema);

module.exports = AfMeetingIntimation;