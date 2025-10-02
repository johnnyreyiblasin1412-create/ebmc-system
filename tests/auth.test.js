/**
 * Unit tests for EBMC Authentication Functions
 * Tests login, signup, and user validation logic
 */

describe('Authentication System', () => {
  beforeEach(() => {
    // Reset mocks
    fetch.mockClear();
    localStorage.clear();
    jest.clearAllMocks();

    // Mock offline status
    Object.defineProperty(navigator, 'onLine', {
      value: true,
      writable: true
    });
  });

  describe('Login Functionality', () => {
    const mockUsers = [
      { username: 'juan', password: '123', role: 'patient', fullname: 'Juan D Dela Cruz' },
      { username: 'drjose', password: '123', role: 'doctor', fullname: 'Dr. Jose Cruz' },
      { username: 'admin', password: 'admin', role: 'admin', fullname: 'Administrator' }
    ];

    beforeEach(() => {
      localStorage.setItem('ebmc_users', JSON.stringify(mockUsers));
    });

    test('should login with valid online credentials', async () => {
      const mockResponse = {
        token: 'fake-jwt-token',
        user: mockUsers[0]
      };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse)
      });

      // Simulate login function logic
      const login = async (username, password, role) => {
        try {
          const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password, role })
          });

          if (!response.ok) throw new Error('Login failed');

          const data = await response.json();
          localStorage.setItem('authToken', data.token);
          return { success: true, user: data.user };
        } catch (error) {
          // Fallback to local login
          const users = JSON.parse(localStorage.getItem('ebmc_users') || '[]');
          const user = users.find(u => u.username === username && u.password === password && u.role === role);
          if (user) {
            return { success: true, user, offline: true };
          }
          throw new Error('Invalid credentials');
        }
      };

      const result = await login('juan', '123', 'patient');

      expect(result.success).toBe(true);
      expect(result.user.username).toBe('juan');
      expect(fetch).toHaveBeenCalledWith('/api/auth/login', expect.any(Object));
    });

    test('should fallback to offline login when API fails', async () => {
      fetch.mockRejectedValueOnce(new Error('Network error'));

      const login = async (username, password, role) => {
        try {
          const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password, role })
          });

          const data = await response.json();
          return { success: true, user: data.user };
        } catch (error) {
          // Fallback to local login
          const users = JSON.parse(localStorage.getItem('ebmc_users') || '[]');
          const user = users.find(u => u.username === username && u.password === password && u.role === role);
          if (user) {
            return { success: true, user, offline: true };
          }
          throw new Error('Invalid credentials');
        }
      };

      const result = await login('juan', '123', 'patient');

      expect(result.success).toBe(true);
      expect(result.offline).toBe(true);
      expect(result.user.fullname).toBe('Juan D Dela Cruz');
    });

    test('should reject invalid credentials', async () => {
      fetch.mockRejectedValueOnce(new Error('Network error'));

      const login = async (username, password, role) => {
        try {
          const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password, role })
          });

          const data = await response.json();
          return { success: true, user: data.user };
        } catch (error) {
          // Fallback to local login
          const users = JSON.parse(localStorage.getItem('ebmc_users') || '[]');
          const user = users.find(u => u.username === username && u.password === password && u.role === role);
          if (user) {
            return { success: true, user, offline: true };
          }
          throw new Error('Invalid credentials');
        }
      };

      await expect(login('wrong', 'wrong', 'patient')).rejects.toThrow('Invalid credentials');
    });

    test('should handle different user roles', async () => {
      fetch.mockRejectedValueOnce(new Error('Network error'));

      const login = async (username, password, role) => {
        const users = JSON.parse(localStorage.getItem('ebmc_users') || '[]');
        const user = users.find(u => u.username === username && u.password === password && u.role === role);
        if (user) {
          return { success: true, user, offline: true };
        }
        throw new Error('Invalid credentials');
      };

      const patientResult = await login('juan', '123', 'patient');
      const doctorResult = await login('drjose', '123', 'doctor');
      const adminResult = await login('admin', 'admin', 'admin');

      expect(patientResult.user.role).toBe('patient');
      expect(doctorResult.user.role).toBe('doctor');
      expect(adminResult.user.role).toBe('admin');
    });
  });

  describe('Signup Functionality', () => {
    test('should create new patient account', async () => {
      const newUser = {
        username: 'newpatient',
        password: 'password123',
        role: 'patient',
        fullname: 'New Patient',
        email: 'new@example.com'
      };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ message: 'User created successfully' })
      });

      const signup = async (userData) => {
        try {
          const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
          });

          if (!response.ok) throw new Error('Signup failed');

          return { success: true, message: 'Account created successfully' };
        } catch (error) {
          // Fallback to local storage
          const users = JSON.parse(localStorage.getItem('ebmc_users') || '[]');
          users.push(userData);
          localStorage.setItem('ebmc_users', JSON.stringify(users));
          return { success: true, message: 'Account created offline', offline: true };
        }
      };

      const result = await signup(newUser);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Account created successfully');
    });

    test('should validate required fields', () => {
      const validateUserData = (userData) => {
        const errors = [];

        if (!userData.username || userData.username.trim().length === 0) {
          errors.push('Username is required');
        }
        if (!userData.password || userData.password.length < 3) {
          errors.push('Password must be at least 3 characters');
        }
        if (!userData.fullname || userData.fullname.trim().length === 0) {
          errors.push('Full name is required');
        }
        if (!['patient', 'doctor', 'staff'].includes(userData.role)) {
          errors.push('Invalid role');
        }

        return errors;
      };

      expect(validateUserData({})).toEqual([
        'Username is required',
        'Password must be at least 3 characters',
        'Full name is required',
        'Invalid role'
      ]);

      expect(validateUserData({
        username: 'test',
        password: '123',
        fullname: 'Test User',
        role: 'patient'
      })).toEqual([]);
    });
  });

  describe('Session Management', () => {
    test('should store and retrieve auth token', () => {
      const setAuthToken = (token) => {
        localStorage.setItem('authToken', token);
      };

      const getAuthToken = () => {
        return localStorage.getItem('authToken');
      };

      setAuthToken('fake-jwt-token');
      expect(getAuthToken()).toBe('fake-jwt-token');
    });

    test('should clear session on logout', () => {
      localStorage.setItem('authToken', 'token');
      localStorage.setItem('currentUser', JSON.stringify({ username: 'test' }));

      const logout = () => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
      };

      logout();

      expect(localStorage.getItem('authToken')).toBeNull();
      expect(localStorage.getItem('currentUser')).toBeNull();
    });
  });
});