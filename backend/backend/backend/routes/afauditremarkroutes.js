const express = require('express');
const router = express.Router();
const AfAuditRemark = require('../models/afauditremarkmodels');

router.put('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const updatedData = req.body;
        const auditRemark = await AfAuditRemark.findOneAndUpdate(
            { purchaseId },
            updatedData,
            { new: true, upsert: true, runValidators: true }
        );
        res.status(200).json(auditRemark);
    } catch (err) {
        console.error('Error saving/updating audit remark:', err);
        res.status(500).json({ message: 'Failed to save audit remark.', error: err.message });
    }
});

router.get('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const auditRemark = await AfAuditRemark.findOne({ purchaseId });
        if (!auditRemark) {
            return res.status(404).json({ message: 'Audit remark not found.' });
        }
        res.status(200).json(auditRemark);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch audit remark.', error: err.message });
    }
});

module.exports = router;