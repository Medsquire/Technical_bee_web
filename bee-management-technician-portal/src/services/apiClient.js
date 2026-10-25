// Centralized API Client with JWT Bearer Token, Offline Resilience, and Session Handling

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const API_PREFIX = '/api/v1';

export const isMockEnabled = import.meta.env.VITE_ENABLE_MOCK_FALLBACK !== 'false';

class ApiClient {
  constructor() {
    this.baseURL = `${BASE_URL}${API_PREFIX}`;
    this.backendAvailable = null; // null: unknown, true: online, false: offline
  }

  getToken() {
    return localStorage.getItem('bee_tech_token');
  }

  setToken(token) {
    if (token) {
      localStorage.setItem('bee_tech_token', token);
    } else {
      localStorage.removeItem('bee_tech_token');
    }
  }

  getUser() {
    try {
      const userStr = localStorage.getItem('bee_tech_user');
      if (!userStr) return null;
      const parsed = JSON.parse(userStr);
      if (parsed?.role === 'ADMIN') {
        this.clearSession();
        return null;
      }
      if (parsed && (!parsed.role || parsed.role === 'MAINTENANCE_TECHNICIAN' || parsed.role === 'TECHNICIAN' || parsed.role === 'GENERAL')) {
        const category = `${parsed.roleCategory || ''} ${parsed.roleTitle || ''}`.toLowerCase();
        if (category.includes('plumb')) parsed.role = 'PLUMBER';
        else if (category.includes('electrician') || category.includes('electrical')) parsed.role = 'ELECTRICIAN';
        else if (category.includes('electricity') || category.includes('power')) parsed.role = 'ELECTRICITY_WORKER';
        else if (category.includes('water')) parsed.role = 'WATER_WORKER';
        else {
          this.clearSession();
          return null;
        }
        parsed.roleTitle = {
          PLUMBER: 'Plumber',
          ELECTRICIAN: 'Electrician',
          ELECTRICITY_WORKER: 'Electricity Worker',
          WATER_WORKER: 'Water Worker'
        }[parsed.role];
        parsed.roleCategory = {
          PLUMBER: 'Plumbing',
          ELECTRICIAN: 'Electrical',
          ELECTRICITY_WORKER: 'Electricity',
          WATER_WORKER: 'Water Supply'
        }[parsed.role];
        localStorage.setItem('bee_tech_user', JSON.stringify(parsed));
      }
      return parsed;
    } catch (e) {
      return null;
    }
  }

  setUser(user) {
    if (user) {
      localStorage.setItem('bee_tech_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('bee_tech_user');
    }
  }

  clearSession() {
    localStorage.removeItem('bee_tech_token');
    localStorage.removeItem('bee_tech_user');
  }

  // Quick health check to test if backend is reachable
  async checkHealth() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(`${this.baseURL}/health`, { credentials: 'omit', signal: controller.signal });
      clearTimeout(timeoutId);
      const contentType = res.headers.get('content-type') || '';
      const isApiResponse = res.ok && !contentType.includes('text/html');
      this.backendAvailable = isApiResponse;
      return isApiResponse;
    } catch (err) {
      this.backendAvailable = false;
      return false;
    }
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = this.getToken();

    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    };

    const config = {
      ...options,
      headers
    };

    if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
      config.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(url, config);

      if (response.status === 401) {
        this.clearSession();
        window.dispatchEvent(new CustomEvent('bee:auth-expired'));
        throw new Error('Session expired or unauthorized. Please sign in again.');
      }

      if (response.status === 403) {
        throw new Error('Access denied. Technician permissions required.');
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Request failed with status ${response.status}`);
      }

      this.backendAvailable = true;
      return data;
    } catch (error) {
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        this.backendAvailable = false;
      }
      throw error;
    }
  }

  get(endpoint, params = {}) {
    const query = new URLSearchParams(params).toString();
    const url = query ? `${endpoint}?${query}` : endpoint;
    return this.request(url, { method: 'GET' });
  }

  post(endpoint, body = {}) {
    return this.request(endpoint, { method: 'POST', body });
  }

  put(endpoint, body = {}) {
    return this.request(endpoint, { method: 'PUT', body });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

export const api = new ApiClient();
