// EBMC Admin Panel Application

class EBMCAdmin {
  constructor() {
    this.apiBase = 'http://localhost:3001/api';
    this.currentUser = null;
    this.currentView = 'dashboard';
    this.users = [];
    this.prescriptions = [];
    this.init();
  }

  init() {
    this.checkAuth();
    this.bindEvents();
    this.loadDashboardData();
  }

  checkAuth() {
    const token = localStorage.getItem('ebmc_token');
    const user = JSON.parse(localStorage.getItem('ebmc_user') || 'null');

    if (!token || !user || user.role !== 'admin') {
      window.location.href = 'index.html';
      return;
    }

    this.currentUser = user;
    document.getElementById('current-user').textContent = `User: ${user.username}`;
  }

  logout() {
    localStorage.removeItem('ebmc_token');
    localStorage.removeItem('ebmc_user');
    window.location.href = 'index.html';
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

  // Dashboard Data
  async loadDashboardData() {
    try {
      const [usersRes, prescriptionsRes] = await Promise.all([
        this.apiCall('/users'),
        this.apiCall('/prescriptions')
      ]);

      this.users = usersRes.data;
      this.prescriptions = prescriptionsRes.data;

      this.updateDashboardMetrics();
      this.renderCharts();

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  }

  updateDashboardMetrics() {
    document.getElementById('total-users-metric').textContent = this.users.length;
    document.getElementById('active-prescriptions-metric').textContent =
      this.prescriptions.filter(p => p.status === 'Ongoing' || p.status === 'Verified').length;
    document.getElementById('pending-verifications-metric').textContent =
      this.prescriptions.filter(p => p.status === 'Pending').length;
  }

  renderCharts() {
    // User growth chart (simplified)
    const userGrowthCtx = document.getElementById('user-growth-chart').getContext('2d');
    new Chart(userGrowthCtx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Users',
          data: [50, 75, 100, 125, 150, this.users.length],
          borderColor: '#007bff',
          backgroundColor: 'rgba(0, 123, 255, 0.1)',
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: { beginAtZero: true }
        }
      }
    });

    // Prescription stats chart
    const prescriptionStatsCtx = document.getElementById('prescription-stats-chart').getContext('2d');
    const statusCounts = this.prescriptions.reduce((acc, p) => {
      acc[p.status] = (acc[p.status] || 0) + 1;
      return acc;
    }, {});

    new Chart(prescriptionStatsCtx, {
      type: 'bar',
      data: {
        labels: Object.keys(statusCounts),
        datasets: [{
          label: 'Prescriptions',
          data: Object.values(statusCounts),
          backgroundColor: ['#ffc107', '#28a745', '#dc3545', '#17a2b8'],
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }

  // View Switching
  switchView(viewName) {
    document.querySelectorAll('.admin-view').forEach(view => view.classList.remove('active'));
    document.querySelectorAll('.sidebar-btn').forEach(btn => btn.classList.remove('active'));

    document.getElementById(`admin-${viewName}-view`).classList.add('active');
    document.querySelector(`[data-view="${viewName}"]`).classList.add('active');

    this.currentView = viewName;
    this.loadViewData(viewName);
  }

  async loadViewData(viewName) {
    switch (viewName) {
      case 'users':
        await this.loadUsersView();
        break;
      case 'prescriptions':
        await this.loadPrescriptionsView();
        break;
      case 'reports':
        this.loadReportsView();
        break;
    }
  }

  // Users View
  async loadUsersView() {
    this.renderUsersTable(this.users);
  }

  renderUsersTable(users) {
    const tbody = document.getElementById('users-table-body');
    tbody.innerHTML = '';

    users.forEach(user => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td><input type="checkbox" class="user-checkbox" data-username="${user.username}"></td>
        <td>${user.fullname}</td>
        <td>${user.role}</td>
        <td>${user.username}</td>
        <td>
          <button class="btn btn-secondary" onclick="admin.editUser('${user.username}')">Edit</button>
          <button class="btn btn-danger" onclick="admin.deleteUser('${user.username}')">Delete</button>
        </td>
      `;
      tbody.appendChild(row);
    });
  }

  // Prescriptions View
  async loadPrescriptionsView() {
    this.renderPrescriptionsTable(this.prescriptions);
  }

  renderPrescriptionsTable(prescriptions) {
    const tbody = document.getElementById('prescriptions-table-body');
    tbody.innerHTML = '';

    prescriptions.forEach(prescription => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${prescription.patient}</td>
        <td>${prescription.medicine} ${prescription.dosage}</td>
        <td>${prescription.doctor}</td>
        <td>${prescription.status}</td>
        <td>
          <button class="btn btn-secondary" onclick="admin.viewPrescription('${prescription._id}')">View</button>
        </td>
      `;
      tbody.appendChild(row);
    });
  }

  // Reports View
  loadReportsView() {
    // Placeholder for reports functionality
  }

  // Action Handlers
  async deleteUser(username) {
    if (!confirm(`Are you sure you want to delete user ${username}?`)) return;

    try {
      await this.apiCall(`/users/${username}`, { method: 'DELETE' });
      this.showToast('User deleted successfully!', 'success');
      await this.loadDashboardData();
      this.loadUsersView();
    } catch (error) {
      this.showToast('Error deleting user', 'error');
    }
  }

  editUser(username) {
    const user = this.users.find(u => u.username === username);
    if (!user) return;

    this.showModal('Edit User', `
      <form id="edit-user-form">
        <div class="form-group">
          <label for="edit-fullname">Full Name</label>
          <input type="text" id="edit-fullname" value="${user.fullname}" required>
        </div>
        <div class="form-group">
          <label for="edit-email">Email</label>
          <input type="email" id="edit-email" value="${user.email || ''}">
        </div>
        <div class="form-group">
          <label for="edit-contact">Contact</label>
          <input type="text" id="edit-contact" value="${user.contact || ''}">
        </div>
      </form>
    `, `
      <button class="btn btn-secondary" onclick="admin.closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="admin.saveUser('${username}')">Save</button>
    `);
  }

  async saveUser(username) {
    const formData = new FormData(document.getElementById('edit-user-form'));
    const updateData = {
      fullname: formData.get('edit-fullname'),
      email: formData.get('edit-email'),
      contact: formData.get('edit-contact')
    };

    try {
      await this.apiCall(`/users/${username}`, {
        method: 'PUT',
        body: JSON.stringify(updateData)
      });
      this.showToast('User updated successfully!', 'success');
      this.closeModal();
      await this.loadDashboardData();
      this.loadUsersView();
    } catch (error) {
      this.showToast('Error updating user', 'error');
    }
  }

  async sendBroadcast() {
    const formData = new FormData(document.getElementById('broadcast-form'));
    const broadcastData = {
      title: formData.get('broadcast-title'),
      message: formData.get('broadcast-message'),
      target: formData.get('broadcast-target')
    };

    try {
      await this.apiCall('/notifications', {
        method: 'POST',
        body: JSON.stringify(broadcastData)
      });
      this.showToast('Broadcast sent successfully!', 'success');
      document.getElementById('broadcast-form').reset();
    } catch (error) {
      this.showToast('Error sending broadcast', 'error');
    }
  }

  // Modal Management
  showModal(title, body, footer) {
    document.getElementById('admin-modal-title').textContent = title;
    document.getElementById('admin-modal-body').innerHTML = body;
    document.getElementById('admin-modal-footer').innerHTML = footer;
    document.getElementById('admin-modal-overlay').style.display = 'flex';
  }

  closeModal() {
    document.getElementById('admin-modal-overlay').style.display = 'none';
  }

  // Toast Notifications
  showToast(message, type = 'info') {
    const container = document.getElementById('admin-toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<p>${message}</p>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 5000);
  }

  // Filtering and Search
  filterUsers() {
    const roleFilter = document.getElementById('user-role-filter').value;
    const statusFilter = document.getElementById('user-status-filter').value;
    const searchTerm = document.getElementById('user-search').value.toLowerCase();

    let filteredUsers = this.users;

    if (roleFilter) {
      filteredUsers = filteredUsers.filter(u => u.role === roleFilter);
    }

    if (statusFilter) {
      // Assuming status is derived from some field, for now just filter by role
      filteredUsers = filteredUsers.filter(u => u.role === statusFilter);
    }

    if (searchTerm) {
      filteredUsers = filteredUsers.filter(u =>
        u.fullname.toLowerCase().includes(searchTerm) ||
        u.username.toLowerCase().includes(searchTerm)
      );
    }

    this.renderUsersTable(filteredUsers);
  }

  // Bulk Actions
  selectAllUsers() {
    const checkboxes = document.querySelectorAll('.user-checkbox');
    const selectAll = document.getElementById('select-all-checkbox').checked;
    checkboxes.forEach(cb => cb.checked = selectAll);
    this.updateBulkActions();
  }

  updateBulkActions() {
    const checkedBoxes = document.querySelectorAll('.user-checkbox:checked');
    const bulkDeleteBtn = document.getElementById('bulk-delete-btn');
    bulkDeleteBtn.disabled = checkedBoxes.length === 0;
  }

  async bulkDeleteUsers() {
    const checkedBoxes = document.querySelectorAll('.user-checkbox:checked');
    const usernames = Array.from(checkedBoxes).map(cb => cb.dataset.username);

    if (!confirm(`Are you sure you want to delete ${usernames.length} users?`)) return;

    try {
      await Promise.all(usernames.map(username =>
        this.apiCall(`/users/${username}`, { method: 'DELETE' })
      ));
      this.showToast(`${usernames.length} users deleted successfully!`, 'success');
      await this.loadDashboardData();
      this.loadUsersView();
    } catch (error) {
      this.showToast('Error deleting users', 'error');
    }
  }

  // Event Binding
  bindEvents() {
    // Sidebar navigation
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('sidebar-btn')) {
        this.switchView(e.target.dataset.view);
      } else if (e.target.classList.contains('logout-btn')) {
        this.logout();
      } else if (e.target.id === 'add-user-btn') {
        this.showAddUserModal();
      } else if (e.target.id === 'clear-filters') {
        this.clearFilters();
      } else if (e.target.id === 'select-all-btn') {
        this.selectAllUsers();
      } else if (e.target.id === 'bulk-delete-btn') {
        this.bulkDeleteUsers();
      }
    });

    // Modal close
    document.getElementById('admin-modal-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'admin-modal-overlay') {
        this.closeModal();
      }
    });

    document.querySelector('.modal-close').addEventListener('click', () => {
      this.closeModal();
    });

    // Forms
    document.getElementById('broadcast-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.sendBroadcast();
    });

    // Filters
    document.getElementById('user-role-filter').addEventListener('change', () => this.filterUsers());
    document.getElementById('user-status-filter').addEventListener('change', () => this.filterUsers());
    document.getElementById('user-search').addEventListener('input', () => this.filterUsers());

    // Select all checkbox
    document.getElementById('select-all-checkbox').addEventListener('change', () => this.selectAllUsers());

    // User checkboxes
    document.addEventListener('change', (e) => {
      if (e.target.classList.contains('user-checkbox')) {
        this.updateBulkActions();
      }
    });
  }

  showAddUserModal() {
    this.showModal('Add User', `
      <form id="add-user-form">
        <div class="form-group">
          <label for="add-username">Username</label>
          <input type="text" id="add-username" required>
        </div>
        <div class="form-group">
          <label for="add-fullname">Full Name</label>
          <input type="text" id="add-fullname" required>
        </div>
        <div class="form-group">
          <label for="add-role">Role</label>
          <select id="add-role" required>
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
            <option value="staff">Staff</option>
          </select>
        </div>
        <div class="form-group">
          <label for="add-password">Password</label>
          <input type="password" id="add-password" required>
        </div>
      </form>
    `, `
      <button class="btn btn-secondary" onclick="admin.closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="admin.addUser()">Add User</button>
    `);
  }

  async addUser() {
    const formData = new FormData(document.getElementById('add-user-form'));
    const userData = {
      username: formData.get('add-username'),
      fullname: formData.get('add-fullname'),
      role: formData.get('add-role'),
      password: formData.get('add-password')
    };

    try {
      await this.apiCall('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
      });
      this.showToast('User added successfully!', 'success');
      this.closeModal();
      await this.loadDashboardData();
      this.loadUsersView();
    } catch (error) {
      this.showToast('Error adding user', 'error');
    }
  }

  clearFilters() {
    document.getElementById('user-role-filter').value = '';
    document.getElementById('user-status-filter').value = '';
    document.getElementById('user-search').value = '';
    this.renderUsersTable(this.users);
  }
}

// Initialize the admin app
const admin = new EBMCAdmin();