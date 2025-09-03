const express = require('express');
const router = express.Router();
const AfComparativeStatement = require('../models/afcomparativestatementmodels');
const AfEnquiryForm = require('../models/afenquiryformmodels'); // Import AfEnquiryForm model

// PUT /api/afcomparativestatement/:purchaseId - Create or update a comparative statement
router.put('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const updatedData = req.body;

        const comparativeStatement = await AfComparativeStatement.findOneAndUpdate(
            { purchaseId },
            updatedData,
            { new: true, upsert: true, runValidators: true }
        );

        res.status(200).json(comparativeStatement);
    } catch (err) {
        console.error('Error saving/updating comparative statement:', err);
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: 'Validation error', errors: err.errors });
        }
        res.status(500).json({ message: 'Failed to save or update comparative statement.', error: err.message });
    }
});

// GET /api/afcomparativestatement/:purchaseId - Get comparative statement data by purchaseId
router.get('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const comparativeStatement = await AfComparativeStatement.findOne({ purchaseId });

        if (!comparativeStatement) {
            // If no comparative statement exists, try to build a draft from Step 3 data
            const enquiryData = await AfEnquiryForm.findOne({ purchaseId });
            if (!enquiryData || !enquiryData.itemsForQuotation || enquiryData.itemsForQuotation.length === 0) {
                 return res.status(404).json({ message: 'Comparative statement not found and no enquiry data to fallback on.' });
            }

            const initialVendorsQuotes = enquiryData.vendorsForEnquiry.map(vendor => ({
                slNo: vendor.slNo,
                name: vendor.name,
                address: vendor.address,
                quotedItems: enquiryData.itemsForQuotation.map(item => ({
                    itemDescription: item.description,
                    ratePerUnit: 0,
                    amount: 0,
                    gstPercentage: 0,
                    gstAmount: 0,
                    total: 0,
                    make: '',
                })),
                warranty: '',
                payment: '',
                delivery: '',
                validity: '',
                gstNo: '',
                levels: '',
                totalA: 0,
                totalB: 0,
                netValue: 0,
            }));

            const initialData = {
                purchaseId: enquiryData.purchaseId,
                subject: enquiryData.productNameFromPrevStep,
                itemsForComparison: enquiryData.itemsForQuotation,
                vendorsQuotes: initialVendorsQuotes,
                overallBuyBackValue: 0,
                recommendationText: '',
                isCompleted: false,
            };

            return res.status(200).json(initialData);
        }

        res.status(200).json(comparativeStatement);
    } catch (err) {
        console.error('Error fetching comparative statement:', err);
        res.status(500).json({ message: 'Failed to fetch comparative statement.', error: err.message });
    }
});

module.exports = router;