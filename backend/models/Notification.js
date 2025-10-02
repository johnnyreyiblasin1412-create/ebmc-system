const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  message: {
    type: String,
    required: true
  },
  timestamp: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['general', 'prescription', 'profile', 'broadcast', 'system', 'refill'],
    default: 'general'
  },
  user: String,
  role: String,
  read: {
    type: Boolean,
    default: false
  },
  readAt: Date
}, {
  timestamps: true
});

module.exports = mongoose.model('Notification', notificationSchema);