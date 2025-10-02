const admin = require('firebase-admin');

admin.initializeApp({
  credential: admin.credential.cert(require('./ebmc-firebase-service-account.json')),
  projectId: process.env.FIREBASE_PROJECT_ID || 'ebmc-system'
});

module.exports = admin;
