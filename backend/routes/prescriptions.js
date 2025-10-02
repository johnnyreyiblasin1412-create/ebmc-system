const express = require('express');
const { auth } = require('./auth');
const Prescription = require('../models/Prescription');
const User = require('../models/User');

const router = express.Router();

// Get all prescriptions
router.get('/', auth, async (req, res) => {
  try {
    let prescriptions;

    if (req.user.role === 'patient') {
      prescriptions = await Prescription.find({ patient: req.user.username });
    } else if (req.user.role === 'doctor') {
      prescriptions = await Prescription.find({ doctor: req.user.username });
    } else {
      prescriptions = await Prescription.find();
    }

    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create prescription
router.post('/', auth, async (req, res) => {
  try {
    console.log('Creating prescription for:', req.body);
    if (req.user.role !== 'doctor') {
      return res.status(403).json({ message: 'Only doctors can create prescriptions' });
    }

    // Find patient by full name to get username
    const patientUser = await User.findOne({ fullname: req.body.patient, role: 'patient' });
    console.log('Patient found:', patientUser);
    if (!patientUser) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const prescription = new Prescription({
      patient: patientUser.username,
      doctor: req.user.username,
      medicine: req.body.medicine,
      dosage: req.body.dosage,
      frequencyPerDay: req.body.frequencyPerDay,
      days: req.body.days,
      requiredDoses: req.body.frequencyPerDay * req.body.days,
      notes: req.body.notes,
      date: req.body.date,
      status: 'Pending',
      doses: []
    });

    console.log('Saving prescription:', prescription);
    await prescription.save();

    // Send push notification to patient using username
    global.sendPushToUser(
      patientUser.username,
      'New Prescription',
      `You have a new prescription for ${req.body.medicine}`
    );

    res.status(201).json(prescription);
  } catch (error) {
    console.error('Error creating prescription:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update prescription status
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const prescription = await Prescription.findById(req.params.id);

    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    // Check permissions
    if (req.user.role !== 'staff' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    prescription.status = status;
    await prescription.save();

    // Send push notification for status change
    if (status === 'Verified') {
      global.sendPushToUser(
        prescription.patient,
        'Prescription Verified',
        `Your prescription for ${prescription.medicine} has been verified`
      );
    }

    res.json(prescription);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Log dose
router.post('/:id/dose', auth, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);

    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    if (req.user.username !== prescription.patient) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const doseTime = new Date().toISOString();
    prescription.doses.push({ time: doseTime });

    // Check if completed
    if (prescription.doses.length >= prescription.requiredDoses) {
      prescription.status = 'Completed';
      global.sendPushToUser(
        prescription.patient,
        'Prescription Completed',
        `Congratulations! You have completed taking ${prescription.medicine}`
      );
    } else if (prescription.doses.length >= prescription.requiredDoses * 0.8 && !prescription.refillReminderSent) {
      // Send refill reminder when 80% of doses are taken
      prescription.refillReminderSent = true;
      global.sendPushToUser(
        prescription.patient,
        'Refill Reminder',
        `Your supply of ${prescription.medicine} is running low. Please request a refill soon.`
      );
    }

    await prescription.save();

    // Send confirmation notification
    global.sendPushToUser(
      prescription.patient,
      'Dose Logged',
      `Dose logged for ${prescription.medicine}`
    );

    res.json(prescription);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;