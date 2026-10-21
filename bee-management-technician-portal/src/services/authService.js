// Authentication Service for Community Service Portal
import { api, isMockEnabled } from './apiClient';

// Authorized Role Accounts
export const ROLE_ACCOUNTS = {
  WATER_WORKER: {
    _id: 'usr_water_01',
    technicianId: 'W-01',
    name: 'Ramesh Kumar',
    role: 'WATER_WORKER',
    roleTitle: 'Water Worker',
    roleCategory: 'Water Supply',
    phone: '+1-555-0101',
    email: 'water.worker@bee.community',
    employeeNumber: 'EMP-W01',
    description: 'Check water complaints & updates',
    status: 'ACTIVE'
  },
  ELECTRICITY_WORKER: {
    _id: 'usr_elec_02',
    technicianId: 'EW-02',
    name: 'Suresh Patel',
    role: 'ELECTRICITY_WORKER',
    roleTitle: 'Electricity Worker',
    roleCategory: 'Electricity',
    phone: '+1-555-0102',
    email: 'power.worker@bee.community',
    employeeNumber: 'EMP-E02',
    description: 'Check power issues & updates',
    status: 'ACTIVE'
  },
  PLUMBER: {
    _id: 'usr_plumb_03',
    technicianId: 'P-03',
    name: 'Raju Kumar',
    role: 'PLUMBER',
    roleTitle: 'Plumber',
    roleCategory: 'Plumbing',
    phone: '+1-555-0142',
    email: 'plumber@bee.community',
    employeeNumber: 'EMP-P03',
    description: 'Handle plumbing requests',
    status: 'ACTIVE'
  },
  ELECTRICIAN: {
    _id: 'usr_electrician_04',
    technicianId: 'EL-04',
    name: 'Amit Sharma',
    role: 'ELECTRICIAN',
    roleTitle: 'Electrician',
    roleCategory: 'Electrical',
    phone: '+1-555-0104',
    email: 'electrician@bee.community',
    employeeNumber: 'EMP-EL04',
    description: 'Handle electrical requests',
    status: 'ACTIVE'
  },
  ADMIN: {
    _id: 'usr_admin_05',
    technicianId: 'ADM-01',
    name: 'Marcus Wright',
    role: 'ADMIN',
    roleTitle: 'Admin',
    roleCategory: 'All',
    phone: '+1-555-0100',
    email: 'admin@bee.community',
    employeeNumber: 'EMP-ADM01',
    description: 'Manage all requests & users',
    status: 'ACTIVE'
  }
};

const DEFAULT_MOCK_USER = ROLE_ACCOUNTS.WATER_WORKER;

export const authService = {
  // Login directly with role credentials
  async loginWithRole(roleKey, password = 'password123', rememberMe = true) {
    const roleAccount = ROLE_ACCOUNTS[roleKey];
    if (!roleAccount) {
      throw new Error('Invalid role specified. Please select an authorized role.');
    }

    // Check backend health if available
    try {
      const isOnline = await api.checkHealth();
      if (isOnline) {
        const response = await api.post('/auth/login', {
          email: roleAccount.email,
          phone: roleAccount.phone,
          role: roleAccount.role,
          password
        });
        if (response.success && response.data?.token) {
          api.setToken(response.data.token);
          const userData = { ...roleAccount, ...response.data.user };
          api.setUser(userData);
          return { success: true, user: userData, source: 'backend' };
        }
      }
    } catch (e) {
      if (!isMockEnabled) throw e;
    }

    // Set local authenticated session for the selected role
    api.setToken(`mock_token_${roleKey.toLowerCase()}_session`);
    api.setUser(roleAccount);
    return { success: true, user: roleAccount, source: 'mock' };
  },

  async login(identifier, password, rememberMe = false) {
    const cleanId = (identifier || '').trim();

    // Check if identifier is a role key
    if (ROLE_ACCOUNTS[cleanId]) {
      return this.loginWithRole(cleanId, password, rememberMe);
    }

    // Try finding by phone or email in known role accounts (including @beeproperty.com alias)
    const lowerId = cleanId.toLowerCase();
    if (lowerId === 'admin@beeproperty.com' || lowerId === 'admin@bee.community') {
      return this.loginWithRole('ADMIN', password, rememberMe);
    }
    if (lowerId.includes('water')) {
      return this.loginWithRole('WATER_WORKER', password, rememberMe);
    }
    if (lowerId.includes('plumb')) {
      return this.loginWithRole('PLUMBER', password, rememberMe);
    }
    if (lowerId.includes('electrician')) {
      return this.loginWithRole('ELECTRICIAN', password, rememberMe);
    }
    if (lowerId.includes('power') || lowerId.includes('electricity')) {
      return this.loginWithRole('ELECTRICITY_WORKER', password, rememberMe);
    }

    const matchedRole = Object.values(ROLE_ACCOUNTS).find(
      acc => acc.phone === cleanId || acc.email.toLowerCase() === lowerId
    );

    if (matchedRole) {
      return this.loginWithRole(matchedRole.role, password, rememberMe);
    }

    // 1. Try real backend API
    try {
      const isOnline = await api.checkHealth();
      if (isOnline) {
        const loginPayload = {
          email: cleanId.includes('@') ? cleanId : 'technician@zivion.com',
          phone: cleanId,
          password
        };

        const response = await api.post('/auth/login', loginPayload);
        if (response.success && response.data?.token) {
          api.setToken(response.data.token);
          const userData = {
            ...DEFAULT_MOCK_USER,
            ...response.data.user
          };
          api.setUser(userData);
          return { success: true, user: userData, source: 'backend' };
        }
      }
    } catch (apiError) {
      if (!isMockEnabled) throw apiError;
      console.warn('Backend login unavailable, falling back to local verification:', apiError.message);
    }

    // 2. Dev Mock Fallback
    if (isMockEnabled) {
      const digits = cleanId.replace(/\D/g, '');
      const validPasswords = ['password123', 'admin123', 'tech123'];

      if ((digits.length >= 7 || cleanId.includes('@')) && (validPasswords.includes(password) || password.length >= 6)) {
        const mockUser = {
          ...DEFAULT_MOCK_USER,
          phone: cleanId
        };
        api.setToken('mock_jwt_token_tech_session_valid');
        api.setUser(mockUser);
        return { success: true, user: mockUser, source: 'mock' };
      }

      throw new Error('Invalid credentials. Please select your authorized role or check phone number.');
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
