const chai = require('chai');
const chaiHttp = require('chai-http');
const server = require('../server');
const expect = chai.expect;

chai.use(chaiHttp);

describe('EBMC API Tests', () => {
  let authToken;
  let testUserId;
  let testPrescriptionId;

  before((done) => {
    // Wait for server to start and database to connect
    setTimeout(done, 3000);
  });

  after((done) => {
    // Clean up test data
    if (testUserId) {
      // Note: In a real scenario, you'd clean up test data
    }
    done();
  });

  describe('Authentication Endpoints', () => {
    it('should login with valid admin credentials', (done) => {
      chai.request(server)
        .post('/api/auth/login')
        .send({ username: 'admin', password: 'admin', role: 'admin' })
        .end((err, res) => {
          expect(res).to.have.status(200);
          expect(res.body).to.have.property('token');
          expect(res.body).to.have.property('user');
          expect(res.body.user.role).to.equal('admin');
          authToken = res.body.token;
          done();
        });
    });

    it('should login with valid doctor credentials', (done) => {
      chai.request(server)
        .post('/api/auth/login')
        .send({ username: 'drjose', password: '123', role: 'doctor' })
        .end((err, res) => {
          expect(res).to.have.status(200);
          expect(res.body).to.have.property('token');
          expect(res.body.user.role).to.equal('doctor');
          done();
        });
    });

    it('should login with valid patient credentials', (done) => {
      chai.request(server)
        .post('/api/auth/login')
        .send({ username: 'juan', password: '123', role: 'patient' })
        .end((err, res) => {
          expect(res).to.have.status(200);
          expect(res.body).to.have.property('token');
          expect(res.body.user.role).to.equal('patient');
          done();
        });
    });

    it('should reject invalid credentials', (done) => {
      chai.request(server)
        .post('/api/auth/login')
        .send({ username: 'invalid', password: 'invalid', role: 'admin' })
        .end((err, res) => {
          expect(res).to.have.status(401);
          done();
        });
    });

    it('should register a new user', (done) => {
      const newUser = {
        username: 'testuser',
        password: 'testpass123',
        role: 'patient',
        fullname: 'Test User',
        email: 'test@example.com'
      };

      chai.request(server)
        .post('/api/auth/register')
        .send(newUser)
        .end((err, res) => {
          expect(res).to.have.status(201);
          expect(res.body).to.have.property('user');
          testUserId = res.body.user._id;
          done();
        });
    });
  });

  describe('User Management', () => {
    it('should get all users (admin only)', (done) => {
      chai.request(server)
        .get('/api/users')
        .set('Authorization', `Bearer ${authToken}`)
        .end((err, res) => {
          expect(res).to.have.status(200);
          expect(res.body).to.be.an('array');
          expect(res.body.length).to.be.greaterThan(0);
          done();
        });
    });

    it('should get user by ID', (done) => {
      chai.request(server)
        .get(`/api/users/${testUserId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .end((err, res) => {
          expect(res).to.have.status(200);
          expect(res.body).to.have.property('username', 'testuser');
          done();
        });
    });

    it('should update user', (done) => {
      chai.request(server)
        .put(`/api/users/${testUserId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ email: 'updated@example.com' })
        .end((err, res) => {
          expect(res).to.have.status(200);
          expect(res.body.email).to.equal('updated@example.com');
          done();
        });
    });
  });

  describe('Prescription Management', () => {
    before((done) => {
      // Create a test prescription
      const prescription = {
        patient: 'Test User',
        doctor: 'Dr. Jose Cruz',
        medicine: 'Test Medicine 500mg',
        dosage: '1 tablet',
        frequencyPerDay: 2,
        days: 5,
        notes: 'Test prescription',
        date: '2025-10-01'
      };

      chai.request(server)
        .post('/api/prescriptions')
        .set('Authorization', `Bearer ${authToken}`)
        .send(prescription)
        .end((err, res) => {
          testPrescriptionId = res.body._id;
          done();
        });
    });

    it('should get all prescriptions', (done) => {
      chai.request(server)
        .get('/api/prescriptions')
        .set('Authorization', `Bearer ${authToken}`)
        .end((err, res) => {
          expect(res).to.have.status(200);
          expect(res.body).to.be.an('array');
          done();
        });
    });

    it('should get prescription by ID', (done) => {
      chai.request(server)
        .get(`/api/prescriptions/${testPrescriptionId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .end((err, res) => {
          expect(res).to.have.status(200);
          expect(res.body).to.have.property('_id', testPrescriptionId);
          expect(res.body).to.have.property('medicine', 'Test Medicine 500mg');
          done();
        });
    });

    it('should update prescription', (done) => {
      chai.request(server)
        .put(`/api/prescriptions/${testPrescriptionId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'Verified' })
        .end((err, res) => {
          expect(res).to.have.status(200);
          expect(res.body.status).to.equal('Verified');
          done();
        });
    });

    it('should log dose for prescription', (done) => {
      chai.request(server)
        .post(`/api/prescriptions/${testPrescriptionId}/log-dose`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ time: new Date().toISOString() })
        .end((err, res) => {
          expect(res).to.have.status(200);
          expect(res.body.doses).to.be.an('array');
          expect(res.body.doses.length).to.be.greaterThan(0);
          done();
        });
    });
  });

  describe('Notification Management', () => {
    it('should get all notifications', (done) => {
      chai.request(server)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${authToken}`)
        .end((err, res) => {
          expect(res).to.have.status(200);
          expect(res.body).to.be.an('array');
          done();
        });
    });

    it('should create a notification', (done) => {
      const notification = {
        message: 'Test notification',
        type: 'system',
        user: 'admin'
      };

      chai.request(server)
        .post('/api/notifications')
        .set('Authorization', `Bearer ${authToken}`)
        .send(notification)
        .end((err, res) => {
          expect(res).to.have.status(201);
          expect(res.body).to.have.property('message', 'Test notification');
          done();
        });
    });
  });

  describe('Push Notification Subscription', () => {
    it('should handle FCM token subscription', (done) => {
      const subscription = {
        username: 'juan',
        token: 'fake-fcm-token',
        deviceId: 'test-device'
      };

      chai.request(server)
        .post('/api/fcm/subscribe')
        .send(subscription)
        .end((err, res) => {
          expect(res).to.have.status(201);
          expect(res.body).to.have.property('message', 'FCM token saved');
          done();
        });
    });

    it('should handle Web Push subscription', (done) => {
      const subscription = {
        username: 'juan',
        subscription: {
          endpoint: 'https://fcm.googleapis.com/fcm/send/test',
          keys: {
            p256dh: 'test-p256dh',
            auth: 'test-auth'
          }
        }
      };

      chai.request(server)
        .post('/api/subscribe')
        .send(subscription)
        .end((err, res) => {
          expect(res).to.have.status(201);
          expect(res.body).to.have.property('message', 'Subscription saved');
          done();
        });
    });
  });

  describe('Error Handling', () => {
    it('should return 401 for unauthorized requests', (done) => {
      chai.request(server)
        .get('/api/users')
        .end((err, res) => {
          expect(res).to.have.status(401);
          done();
        });
    });

    it('should return 404 for non-existent resources', (done) => {
      chai.request(server)
        .get('/api/users/nonexistentid')
        .set('Authorization', `Bearer ${authToken}`)
        .end((err, res) => {
          expect(res).to.have.status(404);
          done();
        });
    });

    it('should handle invalid JSON', (done) => {
      chai.request(server)
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .end((err, res) => {
          expect(res).to.have.status(400);
          done();
        });
    });
  });

  describe('Middleware Tests', () => {
    it('should serve static files', (done) => {
      chai.request(server)
        .get('/system.ebmc.html')
        .end((err, res) => {
          expect(res).to.have.status(200);
          expect(res).to.be.html;
          done();
        });
    });

    it('should handle CORS', (done) => {
      chai.request(server)
        .options('/api/auth/login')
        .end((err, res) => {
          expect(res).to.have.header('access-control-allow-origin');
          done();
        });
    });
  });
});