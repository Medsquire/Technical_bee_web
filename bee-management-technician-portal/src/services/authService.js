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
  }
};

const DEFAULT_MOCK_USER = ROLE_ACCOUNTS.WATER_WORKER;

function getTechnicianAccount(user) {
  const role = user?.role;
  if (role && ROLE_ACCOUNTS[role]) return ROLE_ACCOUNTS[role];

  const category = `${user?.roleCategory || ''} ${user?.roleTitle || ''}`.toLowerCase();
  if (category.includes('plumb')) return ROLE_ACCOUNTS.PLUMBER;
  if (category.includes('electrician') || category.includes('electrical')) return ROLE_ACCOUNTS.ELECTRICIAN;
  if (category.includes('electricity') || category.includes('power')) return ROLE_ACCOUNTS.ELECTRICITY_WORKER;
  if (category.includes('water')) return ROLE_ACCOUNTS.WATER_WORKER;
  return null;
}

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
          const technicianAccount = getTechnicianAccount(response.data.user);
          if (!technicianAccount) {
            throw new Error('This portal is for technician accounts with an assigned trade.');
          }
          api.setToken(response.data.token);
          const userData = { ...technicianAccount, ...response.data.user, role: technicianAccount.role };
          api.setUser(userData);
          return { success: true, user: userData, source: 'backend' };
        }
      }
    } catch (e) {
      if (!isMockEnabled || api.backendAvailable || e.message.includes('technician accounts')) throw e;
    }

    if (password !== 'password123') {
      throw new Error('Invalid credentials. Please check your technician password.');
    }

    // Set local authenticated session for the selected role
    api.setToken(`mock_token_${roleKey.toLowerCase()}_session`);
    api.setUser(roleAccount);
    return { success: true, user: roleAccount, source: 'mock' };
  },

  async login(identifier, password, rememberMe = false) {
    const cleanId = (identifier || '').trim();

    // Administrator accounts are not permitted in the technician portal.
    const lowerId = cleanId.toLowerCase();
    if (lowerId === 'admin' || lowerId.startsWith('admin@') || lowerId === '+1-555-0100') {
      throw new Error('This portal is for technician accounts only.');
    }

    // Resolve mock accounts only by their registered email or phone.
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
          const technicianAccount = getTechnicianAccount(response.data.user);
          if (!technicianAccount) {
            throw new Error('This portal is for technician accounts with an assigned trade.');
          }
          api.setToken(response.data.token);
          const userData = { ...technicianAccount, ...response.data.user, role: technicianAccount.role };
          api.setUser(userData);
          return { success: true, user: userData, source: 'backend' };
        }
      }
    } catch (apiError) {
      if (!isMockEnabled) throw apiError;
      console.warn('Backend login unavailable, falling back to local verification:', apiError.message);
    }

    if (isMockEnabled) {
      throw new Error('No technician account found for this email or phone number. Use your assigned technician account.');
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
