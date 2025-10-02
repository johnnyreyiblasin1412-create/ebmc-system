const express = require('express');
const { auth } = require('./auth');
const Notification = require('../models/Notification');

const router = express.Router();

// Get notifications
router.get('/', auth, async (req, res) => {
  try {
    const notifications = await Notification.find()
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create notification (admin only)
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const notification = new Notification(req.body);
    await notification.save();

    // Send push notification to all users
    const User = require('../models/User');
    const users = await User.find();

    for (const user of users) {
      if (user.pushSubscriptions.length > 0) {
        global.sendPushToUser(user.username, 'Broadcast', req.body.message);
      }
    }

    res.status(201).json(notification);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark as read
router.put('/:id/read', auth, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    notification.read = true;
    notification.readAt = new Date();
    await notification.save();

    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;