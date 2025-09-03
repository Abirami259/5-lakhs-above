// routes/afpurchase.routes.js
const express = require('express');
const router = express.Router();
const Purchase = require('../models/afpurchase.model');

// --- FIX #1: EXPANDED THE STEPS ARRAY TO 14 ---
const steps = [
    'Minutes of Technical Committee Meeting', // Step 1
    'Convener Committee Approval',            // Step 2
    'Enquiry',                                // Step 3
    'Comparative Statement',                  // Step 4
    'Meeting Intimation',                     // Step 5
    'Minutes (Purchase Committee)',           // Step 6
    'Audit Remark',                           // Step 7
    'Claim Bill',                             // Step 8
    'Supply Order',                           // Step 9
    'Sanction',                               // Step 10 
    'Stock Entry',                            // Step 11
    'Abstract',                               // Step 12
    'Claim Bill',                             // Step 13
    'Post Audit'                              // Step 14
];

// Helper function to generate a purchase ID
const generatePurchaseId = (itemName) => {
    const now = new Date();
    const year = now.getFullYear().toString().slice(2);
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    const dateTime = `${year}${month}${day}${hours}${minutes}${seconds}`;
    const formattedItemName = itemName.replace(/\s+/g, '-').toLowerCase();
    return `DCSE-${formattedItemName}-${dateTime}`;
};

// POST /api/purchases - Create a new purchase
router.post('/', async (req, res) => {
    try {
        const { itemName, isBuyBack, estimatedCost, description, requestedBy } = req.body;
        const cost = parseFloat(estimatedCost);

        if (!itemName || typeof itemName !== 'string' || !requestedBy || typeof requestedBy !== 'string') {
            return res.status(400).json({ message: 'Invalid or missing itemName or requestedBy.' });
        }

        const purchaseId = generatePurchaseId(itemName);
        const initialStep = isBuyBack ? 2 : 1;

        const newPurchase = new Purchase({
            purchaseId,
            itemName,
            isBuyBack,
            estimatedCost: cost,
            description,
            requestedBy,
            status: 'In Progress',
            currentStep: initialStep,
            totalSteps: steps.length, // Now correctly uses 14
            workflowStage: steps[initialStep - 1],
        });

        await newPurchase.save();
        res.status(201).json(newPurchase);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to create new purchase.', error: err.message });
    }
});

// GET /api/purchases - Get all purchases
router.get('/', async (req, res) => {
    try {
        const purchases = await Purchase.find({});
        res.status(200).json(purchases);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to fetch purchases.', error: err.message });
    }
});

// GET /api/purchases/:id - Get a single purchase by purchaseId
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const purchase = await Purchase.findOne({ purchaseId: id });
        if (!purchase) {
            return res.status(404).json({ message: 'Purchase not found.' });
        }
        res.status(200).json(purchase);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to fetch purchase.', error: err.message });
    }
});

// PUT /api/purchases/:id/step - Update the current step
router.put('/:id/step', async (req, res) => {
    try {
        const { id } = req.params;
        const { currentStep } = req.body;

        if (typeof currentStep !== 'number' || currentStep < 1 || currentStep > steps.length) {
            return res.status(400).json({
                message: `Invalid currentStep. Must be between 1 and ${steps.length}.`
            });
        }

        const purchase = await Purchase.findOne({ purchaseId: id });
        if (!purchase) {
            return res.status(404).json({ message: 'Purchase not found.' });
        }

        purchase.currentStep = currentStep;
        purchase.workflowStage = steps[currentStep - 1];

        // --- FIX #2: REMOVED LOGIC THAT AUTO-COMPLETED THE PURCHASE AT THE LAST STEP ---
        // The purchase status is now ONLY changed by the /:id/status route below.

        const updatedPurchase = await purchase.save();
        res.status(200).json(updatedPurchase);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to update current step.', error: err.message });
    }
});

// PUT /api/purchases/:id/status - Update the overall status (called by final step)
router.put('/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // Expected to be 'COMPLETED' from Step 14

        const purchase = await Purchase.findOne({ purchaseId: id });
        if (!purchase) {
            return res.status(404).json({ message: 'Purchase not found.' });
        }

        if (status === 'COMPLETED') {
            purchase.status = 'COMPLETED';
            // --- FIX #3: ENSURE FINAL STEP IS SET CORRECTLY ---
            purchase.currentStep = 14; 
            purchase.workflowStage = steps[13]; // Set to the last stage name 'Post Audit'
        } else {
            // Allow reverting to In Progress if needed
            purchase.status = status;
        }
        
        const updatedPurchase = await purchase.save();
        res.status(200).json(updatedPurchase);

    } catch (err) {
        console.error('Error updating purchase status:', err);
        res.status(500).json({ message: 'Server error.', error: err.message });
    }
});

// DELETE /api/purchases/:id - Delete a purchase by purchaseId
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const deletedPurchase = await Purchase.findOneAndDelete({ purchaseId: id });

        if (!deletedPurchase) {
            return res.status(404).json({ message: 'Purchase not found.' });
        }

        res.status(200).json({ message: 'Purchase deleted successfully.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to delete purchase.', error: err.message });
    }
});

module.exports = router;