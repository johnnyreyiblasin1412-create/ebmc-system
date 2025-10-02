const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  role: {
    type: String,
    required: true,
    enum: ['patient', 'doctor', 'staff', 'admin']
  },
  username: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  fullname: {
    type: String,
    required: true
  },
  surname: String,
  first: String,
  middle: String,
  email: String,
  contact: String,
  dob: {
    y: Number,
    m: Number,
    d: Number
  },
  gender: String,
  address: String,
  bloodType: String,
  allergies: String,
  medHistory: String,
  emergency: {
    name: String,
    phone: String
  },
  placeOfBirth: String,
  religion: String,
  civilStatus: String,
  spouseName: String,
  fatherName: String,
  motherName: String,
  occupation: String,
  height: String,
  weight: String,
  pulse: String,
  bp: String,
  temp: String,
  rr: String,
  smoking: String,
  validID: String,
  profilePicture: String,
  license: String,
  position: String,
  pushSubscriptions: [{
    endpoint: String,
    keys: {
      p256dh: String,
      auth: String
    },
    deviceId: String,
    userAgent: String,
    subscribedAt: {
      type: Date,
      default: Date.now
    }
  }],
  fcmTokens: [{
    token: String,
    deviceId: String,
    subscribedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);