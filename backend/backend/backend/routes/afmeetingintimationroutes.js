const express = require('express');
const router = express.Router();
const AfMeetingIntimation = require('../models/afmeetingintimationmodels'); // Import the new model

// PUT /api/afmeetingintimation/:purchaseId - Create or update meeting intimation
router.put('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const updatedData = req.body;

        const meetingIntimation = await AfMeetingIntimation.findOneAndUpdate(
            { purchaseId },
            updatedData,
            { new: true, upsert: true, runValidators: true }
        );

        res.status(200).json(meetingIntimation);
    } catch (err) {
        console.error('Error saving/updating meeting intimation:', err);
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: 'Validation error', errors: err.errors });
        }
        res.status(500).json({ message: 'Failed to save or update meeting intimation.', error: err.message });
    }
});

// GET /api/afmeetingintimation/:purchaseId - Get meeting intimation data by purchaseId
router.get('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const meetingIntimation = await AfMeetingIntimation.findOne({ purchaseId });

        if (!meetingIntimation) {
            return res.status(404).json({ message: 'Meeting intimation not found.' });
        }

        res.status(200).json(meetingIntimation);
    } catch (err) {
        console.error('Error fetching meeting intimation:', err);
        res.status(500).json({ message: 'Failed to fetch meeting intimation.', error: err.message });
    }
});

module.exports = router;