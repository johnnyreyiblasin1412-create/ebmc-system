// EBMC Frontend Application

class EBMCApp {
  constructor() {
    this.apiBase = 'http://localhost:3001/api';
    this.currentUser = null;
    this.currentRole = null;
    this.currentView = null;
    this.init();
  }

  init() {
    this.checkAuth();
    this.bindEvents();
    this.setupWebSocket();
  }

  // Authentication
  checkAuth() {
    const token = localStorage.getItem('ebmc_token');
    const user = JSON.parse(localStorage.getItem('ebmc_user') || 'null');

    if (token && user) {
      this.currentUser = user;
      this.currentRole = user.role;
      this.showDashboard();
    } else {
      this.showLogin();
    }
  }

  async login(username, password, role) {
    try {
      const response = await fetch(`${this.apiBase}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('ebmc_token', data.token);
        localStorage.setItem('ebmc_user', JSON.stringify(data.user));
        this.currentUser = data.user;
        this.currentRole = data.user.role;

        if (this.currentRole === 'admin') {
          window.location.href = 'admin.html';
        } else {
          this.showDashboard();
        }
      } else {
        this.showError('login-form', data.message);
      }
    } catch (error) {
      this.showError('login-form', 'Network error. Please try again.');
    }
  }

  logout() {
    localStorage.removeItem('ebmc_token');
    localStorage.removeItem('ebmc_user');
    this.currentUser = null;
    this.currentRole = null;
    this.showLogin();
  }

  // UI Management
  showLogin() {
    document.querySelectorAll('.screen').forEach(screen => screen.classList.remove('active'));
    document.getElementById('login-screen').classList.add('active');
  }

  showDashboard() {
    document.querySelectorAll('.screen').forEach(screen => screen.classList.remove('active'));
    const dashboardId = `${this.currentRole}-dashboard`;
    document.getElementById(dashboardId).classList.add('active');
    this.loadDashboardData();
  }

  switchView(viewName) {
    const dashboard = document.getElementById(`${this.currentRole}-dashboard`);
    dashboard.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
    document.getElementById(`${this.currentRole}-${viewName}-view`).classList.add('active');
    this.currentView = viewName;
    this.loadViewData(viewName);
  }

  // API Calls
  async apiCall(endpoint, options = {}) {
    const token = localStorage.getItem('ebmc_token');
    const defaultOptions = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      }
    };

    try {
      const response = await fetch(`${this.apiBase}${endpoint}`, { ...defaultOptions, ...options });
      const data = await response.json();
      return { response, data };
    } catch (error) {
      throw new Error('Network error');
    }
  }

  // Dashboard Data Loading
  async loadDashboardData() {
    document.getElementById('user-name').textContent = this.currentUser.fullname;

    if (this.currentRole === 'patient') {
      await this.loadPatientDashboard();
    } else if (this.currentRole === 'doctor') {
      await this.loadDoctorDashboard();
    } else if (this.currentRole === 'staff') {
      await this.loadStaffDashboard();
    }
  }

  async loadPatientDashboard() {
    try {
      // Load prescriptions
      const { data: prescriptions } = await this.apiCall('/prescriptions');
      this.renderPrescriptionList(prescriptions);

      // Load notifications
      const { data: notifications } = await this.apiCall('/notifications');
      this.updateNotificationCount(notifications.filter(n => !n.read).length);

      // Calculate next dose
      const nextDose = this.calculateNextDose(prescriptions);
      document.getElementById('next-dose-info').textContent = nextDose || 'No upcoming doses';

    } catch (error) {
      console.error('Error loading patient dashboard:', error);
    }
  }

  async loadDoctorDashboard() {
    try {
      const { data: prescriptions } = await this.apiCall('/prescriptions');
      document.getElementById('total-prescriptions').textContent = prescriptions.length;

      // Count active patients
      const activePatients = new Set(prescriptions.map(p => p.patient)).size;
      document.getElementById('active-patients').textContent = activePatients;

    } catch (error) {
      console.error('Error loading doctor dashboard:', error);
    }
  }

  async loadStaffDashboard() {
    try {
      const { data: prescriptions } = await this.apiCall('/prescriptions');
      const pendingCount = prescriptions.filter(p => p.status === 'Pending').length;
      document.getElementById('pending-verifications').textContent = pendingCount;

      const { data: users } = await this.apiCall('/users');
      document.getElementById('total-users').textContent = users.length;

    } catch (error) {
      console.error('Error loading staff dashboard:', error);
    }
  }

  // View Data Loading
  async loadViewData(viewName) {
    switch (viewName) {
      case 'prescriptions':
        await this.loadPrescriptionsView();
        break;
      case 'manage-prescriptions':
        await this.loadManagePrescriptionsView();
        break;
      case 'patients':
        await this.loadPatientsView();
        break;
      case 'verify-prescriptions':
        await this.loadVerifyPrescriptionsView();
        break;
      case 'manage-users':
        await this.loadManageUsersView();
        break;
      case 'notifications':
        await this.loadNotificationsView();
        break;
    }
  }

  async loadPrescriptionsView() {
    const { data: prescriptions } = await this.apiCall('/prescriptions');
    this.renderDetailedPrescriptionList(prescriptions);
  }

  async loadManagePrescriptionsView() {
    const { data: prescriptions } = await this.apiCall('/prescriptions');
    this.renderManagePrescriptionTable(prescriptions);
  }

  async loadPatientsView() {
    const { data: users } = await this.apiCall('/users');
    const patients = users.filter(u => u.role === 'patient');
    this.renderPatientsTable(patients);
  }

  async loadVerifyPrescriptionsView() {
    const { data: prescriptions } = await this.apiCall('/prescriptions');
    const pending = prescriptions.filter(p => p.status === 'Pending');
    this.renderVerifyPrescriptionTable(pending);
  }

  async loadManageUsersView() {
    const { data: users } = await this.apiCall('/users');
    this.renderUsersTable(users);
  }

  async loadNotificationsView() {
    const { data: notifications } = await this.apiCall('/notifications');
    this.renderNotificationsList(notifications);
  }

  // Rendering Functions
  renderPrescriptionList(prescriptions) {
    const container = document.getElementById('prescription-list');
    container.innerHTML = '';

    prescriptions.slice(0, 3).forEach(prescription => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <h4>${prescription.medicine} ${prescription.dosage}</h4>
        <p>Dr. ${prescription.doctor} • ${new Date(prescription.date).toLocaleDateString()}</p>
        <p>Status: ${prescription.status} • ${prescription.doses.length}/${prescription.requiredDoses} doses</p>
        <div>
          <button class="btn btn-primary" onclick="app.viewPrescription('${prescription._id}')">View Details</button>
          <button class="btn btn-secondary" onclick="app.logDose('${prescription._id}')">Log Dose</button>
        </div>
      `;
      container.appendChild(card);
    });
  }

  renderDetailedPrescriptionList(prescriptions) {
    const container = document.getElementById('prescription-details');
    container.innerHTML = '';

    prescriptions.forEach(prescription => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <h4>${prescription.medicine} ${prescription.dosage}</h4>
        <p>Dr. ${prescription.doctor} • ${new Date(prescription.date).toLocaleDateString()}</p>
        <p>Frequency: ${prescription.frequencyPerDay}x daily for ${prescription.days} days</p>
        <p>Status: ${prescription.status} • Progress: ${prescription.doses.length}/${prescription.requiredDoses}</p>
        <p>Notes: ${prescription.notes || 'None'}</p>
        <div>
          <button class="btn btn-primary" onclick="app.logDose('${prescription._id}')">Log Dose</button>
        </div>
      `;
      container.appendChild(card);
    });
  }

  renderManagePrescriptionTable(prescriptions) {
    const tbody = document.querySelector('#manage-prescription-list tbody');
    tbody.innerHTML = '';

    prescriptions.forEach(prescription => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${prescription.patient}</td>
        <td>${prescription.medicine}</td>
        <td>Dr. ${prescription.doctor}</td>
        <td>${prescription.status}</td>
        <td>
          <button class="btn btn-secondary" onclick="app.editPrescription('${prescription._id}')">Edit</button>
        </td>
      `;
      tbody.appendChild(row);
    });
  }

  renderPatientsTable(patients) {
    const tbody = document.querySelector('#patients-list tbody');
    tbody.innerHTML = '';

    patients.forEach(patient => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${patient.fullname}</td>
        <td>${patient.email}</td>
        <td>${patient.contact}</td>
        <td>
          <button class="btn btn-secondary" onclick="app.viewPatient('${patient.username}')">View</button>
        </td>
      `;
      tbody.appendChild(row);
    });
  }

  renderVerifyPrescriptionTable(prescriptions) {
    const tbody = document.querySelector('#pending-prescriptions-list tbody');
    tbody.innerHTML = '';

    prescriptions.forEach(prescription => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${prescription.patient}</td>
        <td>${prescription.medicine} ${prescription.dosage}</td>
        <td>Dr. ${prescription.doctor}</td>
        <td>
          <button class="btn btn-success" onclick="app.verifyPrescription('${prescription._id}')">Verify</button>
          <button class="btn btn-danger" onclick="app.rejectPrescription('${prescription._id}')">Reject</button>
        </td>
      `;
      tbody.appendChild(row);
    });
  }

  renderUsersTable(users) {
    const tbody = document.querySelector('#users-list tbody');
    tbody.innerHTML = '';

    users.forEach(user => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${user.fullname}</td>
        <td>${user.role}</td>
        <td>${user.username}</td>
        <td>
          <button class="btn btn-secondary" onclick="app.editUser('${user.username}')">Edit</button>
          <button class="btn btn-danger" onclick="app.deleteUser('${user.username}')">Delete</button>
        </td>
      `;
      tbody.appendChild(row);
    });
  }

  renderNotificationsList(notifications) {
    const container = document.getElementById('notifications-list');
    container.innerHTML = '';

    notifications.forEach(notification => {
      const item = document.createElement('div');
      item.className = `notification-item ${notification.read ? 'read' : 'unread'}`;
      item.innerHTML = `
        <h4>${notification.title}</h4>
        <p>${notification.message}</p>
        <small>${new Date(notification.createdAt).toLocaleString()}</small>
        ${!notification.read ? '<button onclick="app.markAsRead(\'' + notification._id + '\')">Mark as Read</button>' : ''}
      `;
      container.appendChild(item);
    });
  }

  // Action Handlers
  async logDose(prescriptionId) {
    try {
      await this.apiCall(`/prescriptions/${prescriptionId}/dose`, { method: 'POST' });
      this.showToast('Dose logged successfully!', 'success');
      this.loadDashboardData();
    } catch (error) {
      this.showToast('Error logging dose', 'error');
    }
  }

  async verifyPrescription(prescriptionId) {
    try {
      await this.apiCall(`/prescriptions/${prescriptionId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'Verified' })
      });
      this.showToast('Prescription verified!', 'success');
      this.loadViewData('verify-prescriptions');
    } catch (error) {
      this.showToast('Error verifying prescription', 'error');
    }
  }

  async markAsRead(notificationId) {
    try {
      await this.apiCall(`/notifications/${notificationId}/read`, { method: 'PUT' });
      this.loadViewData('notifications');
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }

  // Utility Functions
  calculateNextDose(prescriptions) {
    const now = new Date();
    let nextDose = null;

    prescriptions.forEach(prescription => {
      if (prescription.status === 'Verified' || prescription.status === 'Ongoing') {
        const lastDose = prescription.doses.length > 0 ?
          new Date(Math.max(...prescription.doses.map(d => new Date(d.time)))) : new Date(prescription.date);

        const nextDoseTime = new Date(lastDose.getTime() + (24 / prescription.frequencyPerDay) * 60 * 60 * 1000);

        if (!nextDose || nextDoseTime < nextDose) {
          nextDose = nextDoseTime;
        }
      }
    });

    if (nextDose && nextDose > now) {
      const hours = Math.floor((nextDose - now) / (1000 * 60 * 60));
      return `Next dose in ${hours} hours`;
    }

    return null;
  }

  updateNotificationCount(count) {
    const badge = document.getElementById('notification-count');
    if (count > 0) {
      badge.textContent = count;
      badge.style.display = 'inline';
    } else {
      badge.style.display = 'none';
    }
  }

  showError(formId, message) {
    const errorElement = document.getElementById(`${formId.replace('-form', '')}-error`);
    errorElement.textContent = message;
    errorElement.classList.add('show');
    setTimeout(() => errorElement.classList.remove('show'), 5000);
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<p>${message}</p>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 5000);
  }

  // Event Binding
  bindEvents() {
    // Login
    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const role = document.querySelector('.role-tab.active').dataset.role;
      this.login(formData.get('username'), formData.get('password'), role);
    });

    // Role tabs
    document.querySelectorAll('.role-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.role-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
      });
    });

    // Password toggle
    document.querySelector('.password-toggle').addEventListener('click', () => {
      const input = document.getElementById('password');
      input.type = input.type === 'password' ? 'text' : 'password';
    });

    // Navigation
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('nav-btn')) {
        this.switchView(e.target.dataset.view);
      } else if (e.target.classList.contains('logout-btn')) {
        this.logout();
      } else if (e.target.classList.contains('action-btn')) {
        this.handleAction(e.target.dataset.action);
      }
    });

    // Search and filters
    document.getElementById('prescription-search')?.addEventListener('input', (e) => {
      this.filterPrescriptions(e.target.value);
    });

    document.getElementById('status-filter')?.addEventListener('change', (e) => {
      this.filterPrescriptions('', e.target.value);
    });
  }

  handleAction(action) {
    switch (action) {
      case 'view-prescriptions':
        this.switchView('prescriptions');
        break;
      case 'log-dose':
        // This would open a modal to select prescription
        break;
    }
  }

  filterPrescriptions(searchTerm = '', status = '') {
    const cards = document.querySelectorAll('#prescription-details .card');
    cards.forEach(card => {
      const text = card.textContent.toLowerCase();
      const matchesSearch = !searchTerm || text.includes(searchTerm.toLowerCase());
      const matchesStatus = !status || text.includes(status.toLowerCase());
      card.style.display = matchesSearch && matchesStatus ? 'block' : 'none';
    });
  }

  // WebSocket for real-time notifications
  setupWebSocket() {
    // This would connect to the WebSocket server for real-time updates
    // For now, we'll use polling or implement later
  }
}

// Initialize the app
const app = new EBMCApp();