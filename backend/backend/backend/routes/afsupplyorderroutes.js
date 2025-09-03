const express = require('express');
const router = express.Router();
const AfSupplyOrder = require('../models/afsupplyordermodels');

router.put('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const updatedData = req.body;
        const supplyOrder = await AfSupplyOrder.findOneAndUpdate(
            { purchaseId },
            updatedData,
            { new: true, upsert: true, runValidators: true }
        );
        res.status(200).json(supplyOrder);
    } catch (err) {
        console.error('Error saving/updating supply order:', err);
        res.status(500).json({ message: 'Failed to save supply order.', error: err.message });
    }
});

router.get('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const supplyOrder = await AfSupplyOrder.findOne({ purchaseId });
        if (!supplyOrder) {
            return res.status(404).json({ message: 'Supply order not found.' });
        }
        res.status(200).json(supplyOrder);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch supply order.', error: err.message });
    }
});

module.exports = router;