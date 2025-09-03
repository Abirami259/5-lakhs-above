// backend/backend/routes/afenquiryformroutes.js
const express = require('express');
const router = express.Router();
const AfEnquiryForm = require('../models/afenquiryformmodels');

// PUT /api/afenquiryform/:purchaseId - Create or update an enquiry form
router.put('/:purchaseId', async (req, res) => { // <-- THIS LINE
    try {
        const { purchaseId } = req.params;
        const updatedData = req.body;

        const enquiry = await AfEnquiryForm.findOneAndUpdate(
            { purchaseId },
            updatedData,
            { new: true, upsert: true, runValidators: true }
        );

        res.status(200).json(enquiry);
    } catch (err) {
        console.error('Error saving/updating enquiry form:', err);
        res.status(500).json({ message: 'Failed to save or update enquiry form.', error: err.message });
    }
});

// GET /api/afenquiryform/:purchaseId - Get enquiry form data by purchaseId
router.get('/:purchaseId', async (req, res) => { // <-- AND THIS LINE
    try {
        const { purchaseId } = req.params;
        const enquiry = await AfEnquiryForm.findOne({ purchaseId });

        if (!enquiry) {
            return res.status(404).json({ message: 'Enquiry form not found.' });
        }

        res.status(200).json(enquiry);
    } catch (err) {
        console.error('Error fetching enquiry form:', err);
        res.status(500).json({ message: 'Failed to fetch enquiry form.', error: err.message });
    }
});

module.exports = router;