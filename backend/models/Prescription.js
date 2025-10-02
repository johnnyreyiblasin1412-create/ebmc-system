const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
  patient: {
    type: String,
    required: true
  },
  doctor: {
    type: String,
    required: true
  },
  medicine: {
    type: String,
    required: true
  },
  dosage: {
    type: String,
    required: true
  },
  frequencyPerDay: {
    type: Number,
    required: true
  },
  days: {
    type: Number,
    required: true
  },
  requiredDoses: {
    type: Number,
    required: true
  },
  notes: String,
  date: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Verified', 'Ongoing', 'Completed'],
    default: 'Pending'
  },
  refillReminderSent: {
    type: Boolean,
    default: false
  },
  doses: [{
    time: String,
    loggedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Prescription', prescriptionSchema);