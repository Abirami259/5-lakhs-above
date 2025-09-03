const express = require('express');
const router = express.Router();
const AfSanction = require('../models/afsanctionmodels');

router.put('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const updatedData = req.body;
        const sanction = await AfSanction.findOneAndUpdate(
            { purchaseId },
            updatedData,
            { new: true, upsert: true, runValidators: true }
        );
        res.status(200).json(sanction);
    } catch (err) {
        console.error('Error saving/updating sanction:', err);
        res.status(500).json({ message: 'Failed to save sanction.', error: err.message });
    }
});

router.get('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const sanction = await AfSanction.findOne({ purchaseId });
        if (!sanction) {
            return res.status(404).json({ message: 'Sanction not found.' });
        }
        res.status(200).json(sanction);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch sanction.', error: err.message });
    }
});

module.exports = router;