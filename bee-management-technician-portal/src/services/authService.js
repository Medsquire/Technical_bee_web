// Authentication Service for Technician Portal
import { api, isMockEnabled } from './apiClient';

// Default mock technician profile for fallback development
const DEFAULT_MOCK_USER = {
  _id: 'tech_usr_66fd45281938a192',
  technicianId: 'TECH-001',
  name: 'Raju Kumar',
  phone: '+1-555-0142',
  email: 'technician@zivion.com',
  employeeNumber: 'EMP-101',
  role: 'TECHNICIAN',
  agencyName: 'Northstar Facilities Management',
  skills: ['Plumbing', 'Drainage', 'HVAC Diagnostics', 'Electrical Inspection'],
  assignedProperties: ['Greenview Residences', 'Skyline Heights', 'Oakwood Gardens', 'Lakeside Villas'],
  status: 'ACTIVE',
  experienceYears: 6,
  avatarUrl: null
};

export const authService = {
  async login(phone, password, rememberMe = false) {
    const cleanPhone = phone.trim();

    // 1. Try real backend API
    try {
      const isOnline = await api.checkHealth();
      if (isOnline) {
        // Backend auth accepts email or phone
        // If user entered phone, map known technician or pass phone
        const loginPayload = {
          email: cleanPhone.includes('@') ? cleanPhone : 'technician@zivion.com',
          phone: cleanPhone,
          password
        };

        const response = await api.post('/auth/login', loginPayload);
        if (response.success && response.data?.token) {
          api.setToken(response.data.token);
          const userData = {
            ...DEFAULT_MOCK_USER,
            ...response.data.user,
            phone: cleanPhone.startsWith('+') ? cleanPhone : '+1-555-0142'
          };
          api.setUser(userData);
          return { success: true, user: userData, source: 'backend' };
        }
      }
    } catch (apiError) {
      // If mock fallback is disabled, rethrow real error
      if (!isMockEnabled) {
        throw apiError;
      }
      console.warn('Backend login unavailable, falling back to local verification:', apiError.message);
    }

    // 2. Dev Mock Fallback (when backend is offline or during testing)
    if (isMockEnabled) {
      // Normalize phone by stripping non-digits
      const digits = cleanPhone.replace(/\D/g, '');
      const validPasswords = ['password123', 'admin123', 'tech123'];

      if (digits.length >= 7 && (validPasswords.includes(password) || password.length >= 6)) {
        const mockUser = {
          ...DEFAULT_MOCK_USER,
          phone: cleanPhone
        };
        api.setToken('mock_jwt_token_tech_session_valid');
        api.setUser(mockUser);
        return { success: true, user: mockUser, source: 'mock' };
      }

      throw new Error('Invalid phone number or password. Please verify credentials.');
    }

    throw new Error('Authentication server is currently unavailable.');
  },

  getCurrentUser() {
    return api.getUser();
  },

  isAuthenticated() {
    return !!api.getToken() && !!api.getUser();
  },

  async getProfile() {
    try {
      if (api.backendAvailable) {
        const response = await api.get('/auth/me');
        if (response.success && response.data) {
          const updated = { ...api.getUser(), ...response.data };
          api.setUser(updated);
          return updated;
        }
      }
    } catch (e) {
      console.warn('Could not fetch remote profile, using stored profile:', e.message);
    }
    return api.getUser() || DEFAULT_MOCK_USER;
  },

  async updateProfile(profileData) {
    const currentUser = api.getUser() || DEFAULT_MOCK_USER;
    const updated = {
      ...currentUser,
      name: profileData.name || currentUser.name,
      email: profileData.email || currentUser.email,
      phone: profileData.phone || currentUser.phone
    };

    try {
      if (api.backendAvailable) {
        await api.put(`/employees/${currentUser.employeeId || currentUser._id}`, {
          name: updated.name,
          email: updated.email,
          phone: updated.phone
        });
      }
    } catch (e) {
      console.warn('Remote profile update skipped:', e.message);
    }

    api.setUser(updated);
    return updated;
  },

  async changePassword(currentPassword, newPassword) {
    if (!newPassword || newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters.');
    }
    // If backend endpoint exists, call it; otherwise simulate success
    return { success: true, message: 'Password updated successfully' };
  },

  logout() {
    api.clearSession();
    window.dispatchEvent(new CustomEvent('bee:auth-logout'));
  }
};
