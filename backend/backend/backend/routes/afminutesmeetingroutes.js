const express = require('express');
const router = express.Router();
const AfMinutesMeeting = require('../models/afminutesmeetingmodels');

router.put('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const updatedData = req.body;

        const minutes = await AfMinutesMeeting.findOneAndUpdate(
            { purchaseId: purchaseId },
            updatedData,
            { new: true, runValidators: true, upsert: true }
        );

        if (!minutes) {
            return res.status(404).json({ message: 'Minutes meeting not found.' });
        }

        res.status(200).json(minutes);
    } catch (err) {
        console.error('Error updating minutes meeting:', err);
        if (err.name === 'ValidationError') {
            const errors = Object.keys(err.errors).map(key => err.errors[key].message);
            return res.status(400).json({ message: 'Validation failed', errors: errors, errorDetails: err });
        }
        res.status(500).json({ message: 'Failed to update minutes meeting.', error: err.message });
    }
});

router.get('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const minutes = await AfMinutesMeeting.findOne({ purchaseId });

        if (!minutes) {
            return res.status(404).json({ message: 'Minutes meeting not found.' });
        }

        res.status(200).json(minutes);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch minutes meeting.', error: err.message });
    }
});

module.exports = router;