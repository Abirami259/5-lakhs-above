// File: /routes/afstep14routes.js (Updated Version)

const express = require('express');
const router = express.Router();
// Import all necessary models
const AfStep14 = require('../models/afstep14models');
const AfSanction = require('../models/afsanctionmodels');
const AfClaimbill_Step13 = require('../models/afclaimbillmodels_step13');

// GET route: Now fetches its own data OR pre-fills from previous steps
router.get('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;

        // First, check if a Post Audit record has already been saved
        const existingAudit = await AfStep14.findOne({ purchaseId });
        if (existingAudit) {
            // If it exists, return the saved data
            return res.status(200).json(existingAudit);
        }

        // If not, fetch data from previous steps to pre-populate the form
        const [sanctionData, claimBillData] = await Promise.all([
            AfSanction.findOne({ purchaseId }),
            AfClaimbill_Step13.findOne({ purchaseId }),
        ]);

        if (!sanctionData || !claimBillData) {
            return res.status(404).json({ message: 'Data from Sanction or Claim Bill (Step 13) is not yet available.' });
        }

        // Create a pre-fill object for the frontend
        const prefillData = {
            // Include some read-only data for context
            vendorName: sanctionData.vendorName,
            totalAmount: sanctionData.totalSanctionedAmount,
            // And the editable fields for Step 14
            auditorName: '',
            auditDate: new Date().toISOString().split('T')[0],
            auditRemarks: '',
            status: 'Pending',
            isCompleted: false,
        };

        res.status(200).json(prefillData);
    } catch (error) {
        console.error('Error fetching data for Step 14:', error);
        res.status(500).json({ message: 'Internal server error while fetching data for Step 14.' });
    }
});

// PUT route remains the same, it saves the Step 14 data
router.put('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const updatedData = req.body;
        const step14Data = await AfStep14.findOneAndUpdate(
            { purchaseId },
            updatedData,
            { new: true, upsert: true, runValidators: true }
        );
        res.status(200).json(step14Data);
    } catch (err) {
        res.status(500).json({ message: 'Failed to save Step 14 data.', error: err.message });
    }
});

module.exports = router;