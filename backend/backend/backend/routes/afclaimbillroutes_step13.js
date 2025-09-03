// File: /routes/afclaimbillroutes_step13.js

const express = require('express');
const router = express.Router();
const AfClaimbill_Step13 = require('../models/afclaimbillmodels_step13');

// GET route
router.get('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const claimBill = await AfClaimbill_Step13.findOne({ purchaseId });
    if (!claimBill) {
      return res.status(404).json({ message: 'Claim bill for step 13 not found.' });
    }
    return res.status(200).json(claimBill);
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT route
router.put('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const updatedData = req.body;
    const updatedClaimBill = await AfClaimbill_Step13.findOneAndUpdate(
      { purchaseId },
      { ...updatedData },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    return res.status(200).json(updatedClaimBill);
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;