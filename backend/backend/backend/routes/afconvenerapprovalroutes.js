const express = require('express');
const router = express.Router();
const AfConvenerApproval = require('../models/afconvenerapprovalmodels'); // Changed import
const AfMinutesMeeting = require('../models/afminutesmeetingmodels'); // Changed import

// POST /api/afconvenerapproval - Create a new approval entry
router.post('/', async (req, res) => {
  try {
    const newApproval = new AfConvenerApproval(req.body); // Changed model name
    await newApproval.save();
    res.status(201).json(newApproval);
  } catch (err) {
    console.error('Error saving approval:', err);
    // Added specific ValidationError handling
    if (err.name === 'ValidationError') {
        const errors = {};
        for (const field in err.errors) {
            errors[field] = err.errors[field].message;
        }
        return res.status(400).json({ message: 'Validation error', errors });
    }
    res.status(500).json({ message: 'Failed to create approval.', error: err.message });
  }
});

// PUT /api/afconvenerapproval/:purchaseId - Update or create (upsert) an approval entry
router.put('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;

    const updatedApproval = await AfConvenerApproval.findOneAndUpdate( // Changed model name
      { purchaseId },
      req.body,
      { new: true, runValidators: true, upsert: true }
    );

    res.status(200).json(updatedApproval);
  } catch (err) {
    console.error('Error updating approval:', err);
    // Added specific ValidationError handling
    if (err.name === 'ValidationError') {
        const errors = {};
        for (const field in err.errors) {
            errors[field] = err.errors[field].message;
        }
        return res.status(400).json({ message: 'Validation error', errors });
    }
    res.status(500).json({ message: 'Failed to update approval.', error: err.message });
  }
});

// GET /api/afconvenerapproval/:purchaseId - Get approval details by purchaseId
router.get('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const approval = await AfConvenerApproval.findOne({ purchaseId }); // Changed model name

    if (!approval) {
      return res.status(404).json({ message: 'Approval not found.' });
    }

    res.status(200).json(approval);
  } catch (err) {
    console.error('Failed to fetch approval:', err);
    res.status(500).json({ message: 'Failed to fetch approval.', error: err.message });
  }
});

// GET /api/afconvenerapproval/data-from-step1/:purchaseId
// Fetch and map data from Step 1 (Technical Committee minutes) for Step 2 form use
router.get('/data-from-step1/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const minutes = await AfMinutesMeeting.findOne({ purchaseId }); // Changed model name

    if (!minutes) {
      return res.status(404).json({ message: 'No data found from Step 1.' });
    }

    // Map the data from Step 1 to the format required for Step 2
    const formattedData = {
      purchaseId: minutes.purchaseId,
      refNo: minutes.purchaseId,
      date: new Date().toISOString().split('T')[0],
      subject: minutes.subject,
      background: `The Technical Committee met on ${minutes.meetingDate} and recommended to replace the ${minutes.subject}.`,
      items: (minutes.itemsToReplace || []).map((item, index) => ({
        slNo: index + 1,
        itemDescription: item.itemDescription,
        location: item.location,
        basicPrice: 0,
        quantity: item.quantity,
        totalBasicPrice: 0,
        gstValue: 0,
        totalAmount: 0,
      })),
      buyBackScheme: (minutes.committeeRecommendation || '').toLowerCase().includes('buy-back scheme'),
      signatures: [
        { name: 'Dr. S. Usa', designation: 'HOD, CSE', department: 'Professor and Chairperson' },
        { name: 'Dean CEG', designation: '', department: '' },
        { name: 'Finance officer', designation: '', department: '' },
        { name: 'Additional Registrar(i/c)', designation: '', department: '' },
        { name: 'REGISTRAR', designation: '', department: '' },
      ],
      costEstimate: 0,
      approvalStatus: 'PENDING',
    };

    res.status(200).json(formattedData);
  } catch (err) {
    console.error('Failed to fetch data from Step 1:', err);
    res.status(500).json({ message: 'Failed to fetch data from Step 1.', error: err.message });
  }
});

module.exports = router;
