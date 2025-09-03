const express = require('express');
const router = express.Router();
const AfClaimBill = require('../models/afclaimbillmodels');

router.put('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const updatedData = req.body;
        const claimBill = await AfClaimBill.findOneAndUpdate(
            { purchaseId },
            updatedData,
            { new: true, upsert: true, runValidators: true }
        );
        res.status(200).json(claimBill);
    } catch (err) {
        console.error('Error saving/updating claim bill:', err);
        res.status(500).json({ message: 'Failed to save claim bill.', error: err.message });
    }
});

router.get('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const claimBill = await AfClaimBill.findOne({ purchaseId });
        if (!claimBill) {
            return res.status(404).json({ message: 'Claim bill not found.' });
        }
        res.status(200).json(claimBill);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch claim bill.', error: err.message });
    }
});

module.exports = router;