// Authentication Service for BEE Technician Portal (SQL Web API /api/Auth/*)
import { api, WEB_API_BASE } from './apiClient';

const ALLOWED_PORTAL_ROLES = new Set(['TECHNICIAN', 'AGENCY_ADMIN', 'AGENCY_SUPERVISOR']);

const ROLE_TITLE_MAP = {
  TECHNICIAN: 'Maintenance Technician',
  AGENCY_ADMIN: 'Agency Administrator',
  AGENCY_SUPERVISOR: 'Agency Supervisor'
};

export function normalizeUser(rawUser) {
  if (!rawUser) return null;

  const role = String(rawUser.role || 'TECHNICIAN').toUpperCase();
  const skills = Array.isArray(rawUser.skills) ? rawUser.skills : [];
  const assignedProperties = Array.isArray(rawUser.assignedProperties)
    ? rawUser.assignedProperties
    : rawUser.propertyId
      ? [rawUser.propertyId]
      : [];

  return {
    ...rawUser,
    id: rawUser.id || rawUser.userId || rawUser._id || '',
    userId: rawUser.userId || rawUser.id || rawUser._id || '',
    employeeNumber: rawUser.employeeNumber || rawUser.userId || rawUser.id || '',
    name: rawUser.name || rawUser.email || 'Technician',
    email: rawUser.email || '',
    phone: rawUser.phone || '',
    role,
    roleTitle: rawUser.roleTitle || rawUser.title || ROLE_TITLE_MAP[role] || role.replace(/_/g, ' '),
    roleCategory: rawUser.roleCategory || rawUser.title || skills[0] || '',
    skills,
    assignedProperties,
    active: rawUser.active !== undefined ? rawUser.active : true
  };
}

export const authService = {
  async login(email, password) {
    const cleanEmail = (email || '').trim();
    if (!cleanEmail) {
      throw new Error('Please enter your registered mobile number or email address.');
    }
    if (!password) {
      throw new Error('Please enter your password.');
    }

    if (!WEB_API_BASE) {
      throw new Error('Web API base URL is not configured for SQL authentication.');
    }

    const response = await api.post(`${WEB_API_BASE}/api/Auth/login`, {
      email: cleanEmail,
      password
    });

    const accessToken = response?.data?.accessToken || response?.data?.token || response?.data?.user?.token;
    const refreshToken = response?.data?.refreshToken;
    const rawUser = response?.data?.user;

    if (!response?.success || !accessToken || !rawUser) {
      throw new Error(response?.message || 'Unexpected authentication response from server.');
    }

    const normalizedUser = normalizeUser(rawUser);
    if (!ALLOWED_PORTAL_ROLES.has(normalizedUser.role)) {
      throw new Error(`Access denied: role "${normalizedUser.role}" is not permitted in the Technician Portal.`);
    }

    api.setToken(accessToken);
    if (refreshToken) {
      api.setRefreshToken(refreshToken);
    }
    api.setUser(normalizedUser);

    return { success: true, user: normalizedUser, source: 'backend' };
  },

  async otpLogin(phone, otp) {
    const cleanPhone = String(phone || '').replace(/\D/g, '').slice(-10);
    const cleanOtp = String(otp || '').trim();
    if (cleanPhone.length < 10) {
      throw new Error('Please enter a valid 10-digit registered mobile number.');
    }
    if (!cleanOtp) {
      throw new Error('Please enter the 6-digit OTP (default: 123456).');
    }
    if (!WEB_API_BASE) {
      throw new Error('Web API base URL is not configured for SQL authentication.');
    }

    const response = await api.post(`${WEB_API_BASE}/api/Auth/otp-login`, {
      phone: cleanPhone,
      otp: cleanOtp
    });

    const accessToken = response?.data?.accessToken || response?.data?.token || response?.data?.user?.token;
    const refreshToken = response?.data?.refreshToken;
    const rawUser = response?.data?.user;

    if (!response?.success || !accessToken || !rawUser) {
      throw new Error(response?.message || 'Invalid phone number or OTP.');
    }

    const normalizedUser = normalizeUser(rawUser);
    if (!ALLOWED_PORTAL_ROLES.has(normalizedUser.role)) {
      throw new Error(`Access denied: role "${normalizedUser.role}" is not permitted in the Technician Portal.`);
    }

    api.setToken(accessToken);
    if (refreshToken) {
      api.setRefreshToken(refreshToken);
    }
    api.setUser(normalizedUser);

    return { success: true, user: normalizedUser, source: 'backend' };
  },

  getCurrentUser() {
    return api.getUser();
  },

  isAuthenticated() {
    return Boolean(api.getToken() && api.getUser());
  },

  async getProfile() {
    if (!api.getToken()) return null;

    try {
      const response = await api.get(`${WEB_API_BASE}/api/Auth/me`);
      if (response?.success && response?.data) {
        const merged = normalizeUser({
          ...api.getUser(),
          ...response.data
        });
        api.setUser(merged);
        return merged;
      }
    } catch (e) {
      if (!api.getToken()) {
        return null;
      }
      console.warn('Could not refresh profile from /auth/me:', e.message);
    }

    return api.getUser();
  },

  async updateProfile() {
    throw new Error('Profile updates are managed by Agency Admin; backend endpoint is not yet available.');
  },

  async changePassword() {
    throw new Error('Password updates are managed by Agency Admin; backend endpoint is not yet available.');
  },

  async logout() {
    const token = api.getToken();
    if (token) {
      try {
        await api.post('/auth/logout', {});
      } catch {
        // Best-effort server session invalidation
      }
    }
    api.clearSession();
    window.dispatchEvent(new CustomEvent('bee:auth-logout'));
  }
};
