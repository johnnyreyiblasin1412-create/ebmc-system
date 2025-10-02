require('dotenv').config(); // Load environment variables
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const webpush = require('web-push');
const http = require('http');
const socketIo = require('socket.io'); // For real-time notifications

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*", // Allow all origins for now
    methods: ["GET", "POST"]
  }
});
console.log('Server setup complete'); // debug

// Middleware
app.use(cors());
app.use(express.json());
// Auto-create admin account on startup
const User = require('./models/User');
const bcrypt = require('bcryptjs');

async function createDefaultAdmin() {
  try {
    const existingAdmin = await User.findOne({ username: 'admin' });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin', 10);
      const admin = new User({
        role: 'admin',
        username: 'admin',
        password: hashedPassword,
        fullname: 'Administrator'
      });
      await admin.save();
      console.log('Default admin account created');
    } else {
      console.log('Admin account already exists');
    }
  } catch (error) {
    console.error('Error creating default admin:', error);
  }
}

async function createDefaultUsers() {
  const defaultUsers = [
    // Patients
    {role:"patient", username:"juan", password:"123", fullname:"Juan D Dela Cruz",
     surname:"Dela Cruz", first:"Juan", middle:"D",
     email:"juan@example.com", contact:"09171234567",
     dob:{y:1991,m:5,d:12}, gender:"Male", address:"Virac, Catanduanes", bloodType:"O+", allergies:"None", medHistory:"None",
     emergency:{name:"Ana Dela Cruz",phone:"09170000001"},
     placeOfBirth:"Virac, Catanduanes", religion:"Catholic", civilStatus:"Single", spouseName:"", fatherName:"Pedro Dela Cruz", motherName:"Maria Dela Cruz",
     occupation:"Farmer", height:"170", weight:"70", pulse:"72", bp:"120/80", temp:"36.5", rr:"16", smoking:"Non-Smoker"},
    {role:"patient", username:"maria", password:"123", fullname:"Maria R Santos",
     surname:"Santos", first:"Maria", middle:"R",
     email:"maria@example.com", contact:"09179876543",
     dob:{y:1995,m:9,d:3}, gender:"Female", address:"Tabaco, Albay", bloodType:"A+", allergies:"Penicillin", medHistory:"Asthma",
     emergency:{name:"Jose Santos",phone:"09170000002"},
     placeOfBirth:"Tabaco, Albay", religion:"Catholic", civilStatus:"Married", spouseName:"Jose Santos", fatherName:"Pedro Santos", motherName:"Rosa Santos",
     occupation:"Teacher", height:"165", weight:"60", pulse:"75", bp:"118/78", temp:"36.7", rr:"18", smoking:"Non-Smoker"},
    {role:"patient", username:"pedro", password:"123", fullname:"Pedro A Ramos",
     surname:"Ramos", first:"Pedro", middle:"A",
     email:"pedro@example.com", contact:"09175678901",
     dob:{y:1988,m:1,d:22}, gender:"Male", address:"Legazpi, Albay", bloodType:"B-", allergies:"None", medHistory:"Type 2 Diabetes",
     emergency:{name:"Rosa Ramos",phone:"09170000003"},
     placeOfBirth:"Legazpi, Albay", religion:"Catholic", civilStatus:"Married", spouseName:"Rosa Ramos", fatherName:"Carlos Ramos", motherName:"Elena Ramos",
     occupation:"Driver", height:"175", weight:"80", pulse:"78", bp:"135/85", temp:"36.6", rr:"17", smoking:"Smoker"},
    {role:"patient", username:"ana", password:"123", fullname:"Ana B Villanueva",
     surname:"Villanueva", first:"Ana", middle:"B",
     email:"ana@example.com", contact:"09172345678",
     dob:{y:1999,m:12,d:1}, gender:"Female", address:"Sorsogon City", bloodType:"AB+", allergies:"NSAIDs", medHistory:"None",
     emergency:{name:"Mark Villanueva",phone:"09170000004"},
     placeOfBirth:"Sorsogon City", religion:"Catholic", civilStatus:"Single", spouseName:"", fatherName:"Mark Villanueva", motherName:"Lisa Villanueva",
     occupation:"Student", height:"160", weight:"55", pulse:"70", bp:"110/70", temp:"36.4", rr:"15", smoking:"Non-Smoker"},
    {role:"patient", username:"ramon", password:"123", fullname:"Ramon C Garcia",
     surname:"Garcia", first:"Ramon", middle:"C",
     email:"ramon@example.com", contact:"09173456789",
     dob:{y:1985,m:7,d:8}, gender:"Male", address:"Naga, Camarines Sur", bloodType:"O-", allergies:"Seafood", medHistory:"Hypertension",
     emergency:{name:"Luz Garcia",phone:"09170000005"},
     placeOfBirth:"Naga, Camarines Sur", religion:"Catholic", civilStatus:"Married", spouseName:"Luz Garcia", fatherName:"Antonio Garcia", motherName:"Carmen Garcia",
     occupation:"Mechanic", height:"172", weight:"75", pulse:"80", bp:"140/90", temp:"36.8", rr:"19", smoking:"Quitter"},
    // Doctors
    {role:"doctor", username:"drjose", password:"123", fullname:"Dr. Jose Cruz", surname:"Cruz", first:"Jose", middle:"", license:"D-0001", address:"Virac, Catanduanes", position:"Physician"},
    {role:"doctor", username:"drliza", password:"123", fullname:"Dr. Liza Reyes", surname:"Reyes", first:"Liza", middle:"", license:"D-0002", address:"San Andres, Catanduanes", position:"Physician"},
    {role:"doctor", username:"drmark", password:"123", fullname:"Dr. Mark Dizon", surname:"Dizon", first:"Mark", middle:"", license:"D-0003", address:"Caramoran, Catanduanes", position:"Physician"},
    {role:"doctor", username:"drcarla", password:"123", fullname:"Dr. Carla Mendoza", surname:"Mendoza", first:"Carla", middle:"", license:"D-0004", address:"Pandan, Catanduanes", position:"Physician"},
    {role:"doctor", username:"dranthony", password:"123", fullname:"Dr. Anthony Perez", surname:"Perez", first:"Anthony", middle:"", license:"D-0005", address:"Bato, Catanduanes", position:"Physician"},
    // Staff
    {role:"staff", username:"staff1", password:"123", fullname:"Jose Rizal Cruz", surname:"Cruz", first:"Jose", middle:"Rizal", email:"staff1@ebmc.ph", license:"S-0001", address:"Virac, Catanduanes", position:"Nurse Assistant"}
  ];

  for (const userData of defaultUsers) {
    try {
      const existingUser = await User.findOne({ username: userData.username });
      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        const user = new User({
          ...userData,
          password: hashedPassword
        });
        await user.save();
        console.log(`Default user ${userData.username} created`);
      }
    } catch (error) {
      console.error(`Error creating default user ${userData.username}:`, error);
    }
  }
}

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ebmc', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(async () => {
  console.log('MongoDB connected');
  await createDefaultAdmin();
  await createDefaultUsers();
})
  .catch(err => console.log(err));

app.use(express.static('public'));



// Web Push configuration
webpush.setVapidDetails(
  'mailto:test@example.com',
  process.env.VAPID_PUBLIC_KEY || 'BDefaultPublicKeyForTesting',
  process.env.VAPID_PRIVATE_KEY || 'DefaultPrivateKeyForTesting'
);

// Firebase Admin for FCM
let firebaseAdmin = null;
try {
  firebaseAdmin = require('./firebase-config');
  console.log('Firebase Admin initialized successfully');
} catch (error) {
  console.log('Firebase Admin not configured:', error.message);
  console.log('FCM notifications will fallback to WebSocket only');
}

// Models
const Prescription = require('./models/Prescription');
const Notification = require('./models/Notification');

// Routes
app.use('/api/auth', require('./routes/auth').router);
app.use('/api/users', require('./routes/users'));
app.use('/api/prescriptions', require('./routes/prescriptions'));
app.use('/api/notifications', require('./routes/notifications'));

// Push notification subscription (Web Push API)
app.post('/api/subscribe', async (req, res) => {
  const { username, subscription } = req.body;

  try {
    const user = await User.findOne({ username });
    if (user) {
      // Check if subscription already exists
      const existingSub = user.pushSubscriptions.find(sub =>
        sub.endpoint === subscription.endpoint
      );

      if (!existingSub) {
        user.pushSubscriptions.push({
          endpoint: subscription.endpoint,
          keys: subscription.keys,
          deviceId: Date.now().toString()
        });
        await user.save();
      }
    }
    res.status(201).json({ message: 'Subscription saved' });
  } catch (error) {
    console.error('Error saving subscription:', error);
    res.status(500).json({ error: 'Failed to save subscription' });
  }
});

// FCM token registration
app.post('/api/fcm/subscribe', async (req, res) => {
  const { username, token, deviceId } = req.body;

  try {
    const user = await User.findOne({ username });
    if (user) {
      // Check if FCM token already exists
      const existingToken = user.fcmTokens.find(t =>
        t.token === token || t.deviceId === deviceId
      );

      if (!existingToken) {
        user.fcmTokens.push({
          token: token,
          deviceId: deviceId || Date.now().toString()
        });
        await user.save();
        console.log('FCM token saved for user:', username);
      }
    }
    res.status(201).json({ message: 'FCM token saved' });
  } catch (error) {
    console.error('Error saving FCM token:', error);
    res.status(500).json({ error: 'Failed to save FCM token' });
  }
});

// WebSocket connection
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('register-device', async (data) => {
    socket.username = data.username;
    console.log(`Device registered for ${data.username}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Global function to send push notifications
global.sendPushToUser = async (username, title, body, data = {}) => {
  try {
    const user = await User.findOne({ username });
    if (!user) return;

    // Determine click action based on user role
    const clickAction = user.role === 'admin' ? '/admin.ebmc.html' : '/system.ebmc.html';

    // Send via WebSocket for real-time (when user is online)
    io.emit('notification', { username, title, body, data: { ...data, click_action: clickAction } });

    // Send via FCM for background notifications (when app is closed)
    if (firebaseAdmin && user.fcmTokens && user.fcmTokens.length > 0) {
      const message = {
        notification: {
          title: title,
          body: body,
          icon: '/logo ebmc.png'
        },
        data: {
          ...data,
          click_action: clickAction
        },
        tokens: user.fcmTokens.map(t => t.token)
      };

      try {
        const response = await firebaseAdmin.messaging().sendMulticast(message);
        console.log('FCM notification sent:', response.successCount, 'success,', response.failureCount, 'failed');
      } catch (fcmError) {
        console.error('FCM send error:', fcmError);
      }
    }

    // Fallback to Web Push API if FCM not available
    if (!firebaseAdmin && user.pushSubscriptions && user.pushSubscriptions.length > 0) {
      const payload = JSON.stringify({
        title,
        body,
        icon: '/logo ebmc.png',
        data: { ...data, click_action: clickAction }
      });

      const promises = user.pushSubscriptions.map(subscription => {
        return webpush.sendNotification(subscription, payload)
          .catch(err => console.log('Web Push failed for subscription:', err));
      });

      await Promise.all(promises);
    }

  } catch (error) {
    console.error('Error sending push notification:', error);
  }
};

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});