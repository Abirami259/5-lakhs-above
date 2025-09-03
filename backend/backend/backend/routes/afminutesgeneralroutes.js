const express = require('express');
const router = express.Router();
const AfMinutesGeneral = require('../models/afminutesgeneralmodels');
const AfComparativeStatement = require('../models/afcomparativestatementmodels');
const AfMinutesMeeting = require('../models/afminutesmeetingmodels');
const AfMeetingIntimation = require('../models/afmeetingintimationmodels');

router.put('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const updatedData = req.body;

        const minutesGeneral = await AfMinutesGeneral.findOneAndUpdate(
            { purchaseId },
            updatedData,
            { new: true, upsert: true, runValidators: true }
        );

        res.status(200).json(minutesGeneral);
    } catch (err) {
        console.error('Error saving/updating Minutes (Purchase Committee):', err);
        if (err.name === 'ValidationError') {
            const errors = Object.keys(err.errors).map(key => err.errors[key].message);
            return res.status(400).json({ message: 'Validation failed', errors: errors });
        }
        res.status(500).json({ message: 'Failed to save or update Minutes (Purchase Committee).', error: err.message });
    }
});

router.get('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const minutesGeneral = await AfMinutesGeneral.findOne({ purchaseId });

        if (!minutesGeneral) {
            const dataStep1 = await AfMinutesMeeting.findOne({ purchaseId });
            const dataStep4 = await AfComparativeStatement.findOne({ purchaseId });
            const dataStep5 = await AfMeetingIntimation.findOne({ purchaseId });

            if (!dataStep1 || !dataStep4 || !dataStep5) {
                return res.status(404).json({ message: 'Minutes (Purchase Committee) not found and no data to fallback on from previous steps.' });
            }

            const lowestCostVendor = dataStep4.vendorsQuotes?.sort((a, b) => a.netValue - b.netValue)[0];
            
            const initialData = {
                purchaseId: dataStep1.purchaseId,
                minutesDate: dataStep5.meetingDate,
                meetingTimeFromPrevStep: dataStep5.meetingTime,
                meetingLocationFromPrevStep: dataStep1.meetingLocation,
                committeeMembers: dataStep5.attendees,
                refTechnicalMeetingDate: dataStep1.meetingDate,
                firmsComparedCount: dataStep4.vendorsQuotes?.length,
                itemsDiscussed: dataStep4.itemsForComparison.map(item => ({ itemDescription: item.description, quantity: item.quantity })),
                recommendedVendorName: lowestCostVendor?.name,
                recommendedVendorAddress: lowestCostVendor?.address,
                recommendedAmount: lowestCostVendor?.netValue,
                budgetAllotted: 1500000,
                amountIncurred: 881514,
                balanceAmount: 618486,
                headOfAccount: '4.2.25. DCSE – (xxv). Computer/Equipment Maintenance',
                subject: dataStep1.subject,
                isCompleted: false,
            };

            const newMinutesGeneral = new AfMinutesGeneral(initialData);
            await newMinutesGeneral.save();

            return res.status(200).json(newMinutesGeneral);
        }

        res.status(200).json(minutesGeneral);
    } catch (err) {
        console.error('Error fetching Minutes (Purchase Committee):', err);
        res.status(500).json({ message: 'Failed to fetch Minutes (Purchase Committee).', error: err.message });
    }
});

module.exports = router;