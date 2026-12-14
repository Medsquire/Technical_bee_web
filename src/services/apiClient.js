// Centralized API Client with JWT Bearer Token, Refresh Token, and Session Handling

export const REST_API_BASE = (
  import.meta.env.rest_apis ||
  import.meta.env.VITE_REST_APIS ||
  import.meta.env.VITE_API_URL ||
  ''
).replace(/\/+$/, '');

export const WEB_API_BASE = (
  import.meta.env.web_apis ||
  import.meta.env.VITE_WEB_APIS ||
  ''
).replace(/\/+$/, '');

export const isMockEnabled = false;

const API_PREFIX = '/api/v1';
const TOKEN_KEY = 'bee_tech_token';
const REFRESH_TOKEN_KEY = 'bee_tech_refresh_token';
const USER_KEY = 'bee_tech_user';

function deriveCreatedMessage(url, payload) {
  const rawMsg =
    payload?.message ||
    payload?.data?.message ||
    payload?.data?.title ||
    '';
  if (rawMsg && typeof rawMsg === 'string' && rawMsg.trim() && rawMsg.trim().toLowerCase() !== 'success') {
    return rawMsg.trim();
  }
  const cleanPath = String(url || '').split('?')[0].toLowerCase();
  if (cleanPath.includes('/notes')) return 'Job note added successfully.';
  if (cleanPath.includes('/attachments')) return 'Attachment added successfully.';
  if (cleanPath.includes('/feedback')) return 'Feedback submitted successfully.';
  if (cleanPath.includes('/work-orders') || cleanPath.includes('/assignments')) return 'Assignment created successfully.';
  if (cleanPath.includes('/service-requests') || cleanPath.includes('/maintenance')) return 'Service request created successfully.';
  if (cleanPath.includes('/upload')) return 'File uploaded successfully.';
  return 'Created successfully (201).';
}

export function emitCreated201Toast(response, payload, url) {
  if (typeof window === 'undefined') return;
  if (response?.status !== 201 && Number(payload?.statusCode) !== 201) return;
  const message = deriveCreatedMessage(url, payload);
  window.dispatchEvent(
    new CustomEvent('bee:created-201', {
      detail: { message, status: response?.status || 201, url }
    })
  );
}

function extractErrorMessage(payload, fallback) {
  if (!payload) return fallback;
  if (typeof payload === 'string') return payload;
  if (typeof payload.message === 'string' && payload.message.trim()) return payload.message;
  if (typeof payload.error?.message === 'string' && payload.error.message.trim()) return payload.error.message;
  if (typeof payload.error === 'string' && payload.error.trim()) return payload.error;
  if (typeof payload.title === 'string' && payload.title.trim()) return payload.title;
  if (typeof payload.detail === 'string' && payload.detail.trim()) return payload.detail;
  return fallback;
}

class ApiClient {
  constructor() {
    this.baseURL = REST_API_BASE ? `${REST_API_BASE}${API_PREFIX}` : API_PREFIX;
    this.healthURL = REST_API_BASE ? `${REST_API_BASE}/health/ready` : '/health/ready';
    this.backendAvailable = null; // null: unknown, true: online, false: offline
    this._refreshPromise = null;
    this._inFlightGets = new Map();
  }

  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  setToken(token) {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }

  getRefreshToken() {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  setRefreshToken(token) {
    if (token) {
      localStorage.setItem(REFRESH_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
  }

  getUser() {
    try {
      const userStr = localStorage.getItem(USER_KEY);
      if (!userStr) return null;
      return JSON.parse(userStr);
    } catch (e) {
      return null;
    }
  }

  setUser(user) {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }

  clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  async checkHealth() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(this.healthURL, {
        credentials: 'omit',
        signal: controller.signal
      });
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

  isTokenExpiringSoon(token, bufferSeconds = 60) {
    if (!token || typeof token !== 'string') return false;
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    try {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
      const payload = JSON.parse(atob(padded));
      if (!payload || typeof payload.exp !== 'number') return false;
      const nowSec = Math.floor(Date.now() / 1000);
      return payload.exp <= nowSec + bufferSeconds;
    } catch {
      return false;
    }
  }

  async refreshAccessToken() {
    if (this._refreshPromise) {
      return this._refreshPromise;
    }

    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      return false;
    }

    this._refreshPromise = (async () => {
      try {
        const res = await fetch(`${this.baseURL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken })
        });

        const text = await res.text();
        let data = {};
        try {
          data = text ? JSON.parse(text) : {};
        } catch {
          data = {};
        }

        const newAccessToken = data?.data?.accessToken || data?.data?.token;
        if (!res.ok || data?.success === false || !newAccessToken) {
          return false;
        }

        this.setToken(newAccessToken);
        if (data?.data?.refreshToken) {
          this.setRefreshToken(data.data.refreshToken);
        }
        return true;
      } catch {
        return false;
      } finally {
        this._refreshPromise = null;
      }
    })();

    return this._refreshPromise;
  }

  async request(endpoint, options = {}, _retry = false) {
    const cleanEndpoint = String(endpoint || '');
    const isExternalOrProxyUrl =
      /^https?:\/\//i.test(cleanEndpoint) ||
      cleanEndpoint.startsWith('/web-api') ||
      Boolean(WEB_API_BASE && cleanEndpoint.startsWith(WEB_API_BASE));
    const url = isExternalOrProxyUrl ? cleanEndpoint : `${this.baseURL}${cleanEndpoint}`;
    const lowerEndpoint = cleanEndpoint.toLowerCase();
    const isAuthPublicEndpoint =
      lowerEndpoint.includes('/auth/login') ||
      lowerEndpoint.includes('/auth/otp-login') ||
      lowerEndpoint.includes('/auth/refresh');

    let token = this.getToken();
    if (!_retry && !isAuthPublicEndpoint && token && this.isTokenExpiringSoon(token) && this.getRefreshToken()) {
      const refreshed = await this.refreshAccessToken();
      if (refreshed) {
        token = this.getToken();
      }
    }

    const isFormData = options.body instanceof FormData;

    const headers = {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    };

    if (isFormData && headers['Content-Type']) {
      delete headers['Content-Type'];
    }

    const config = {
      ...options,
      headers
    };

    const method = (options.method || 'GET').toUpperCase();
    if (method === 'GET' || method === 'HEAD') {
      delete config.body;
    } else if (options.body !== undefined && options.body !== null && typeof options.body === 'object' && !isFormData) {
      config.body = JSON.stringify(options.body);
    }

    const dedupeKey = method === 'GET' && !_retry ? `${url}::${token || 'anon'}` : '';
    if (dedupeKey && this._inFlightGets.has(dedupeKey)) {
      return this._inFlightGets.get(dedupeKey);
    }

    const exec = (async () => {
    try {
      const response = await fetch(url, config);

      if (response.status === 401) {
        if (!_retry && !isAuthPublicEndpoint) {
          const refreshed = await this.refreshAccessToken();
          if (refreshed) {
            return this.request(endpoint, options, true);
          }
        }

        const errText = await response.text().catch(() => '');
        let errData = {};
        try {
          errData = errText ? JSON.parse(errText) : {};
        } catch {
          errData = {};
        }

        if (!isAuthPublicEndpoint) {
          this.clearSession();
          window.dispatchEvent(new CustomEvent('bee:auth-expired'));
          throw new Error(extractErrorMessage(errData, 'Session expired or unauthorized. Please sign in again.'));
        }

        throw new Error(extractErrorMessage(errData, 'Invalid email or password.'));
      }

      const rawText = await response.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = { message: rawText };
      }

      if (response.status === 403) {
        throw new Error(extractErrorMessage(data, 'Access denied. Technician or Agency permissions required.'));
      }

      if (!response.ok) {
        throw new Error(extractErrorMessage(data, `Request failed with status ${response.status}`));
      }

      this.backendAvailable = true;
      emitCreated201Toast(response, data, url);
      return data;
    } catch (error) {
      if (error.name === 'TypeError' && error.message.toLowerCase().includes('fetch')) {
        this.backendAvailable = false;
      }
      throw error;
    }
    })();

    if (dedupeKey) {
      this._inFlightGets.set(dedupeKey, exec);
      exec.finally(() => this._inFlightGets.delete(dedupeKey));
    }
    return exec;
  }

  get(endpoint, params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    );
    const query = new URLSearchParams(cleanParams).toString();
    const url = query ? `${endpoint}?${query}` : endpoint;
    return this.request(url, { method: 'GET' });
  }

  post(endpoint, body = {}) {
    return this.request(endpoint, { method: 'POST', body });
  }

  put(endpoint, body = {}) {
    return this.request(endpoint, { method: 'PUT', body });
  }

  patch(endpoint, body = {}) {
    return this.request(endpoint, { method: 'PATCH', body });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

export const api = new ApiClient();
