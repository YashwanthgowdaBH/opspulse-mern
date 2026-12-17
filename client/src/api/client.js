const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

const TOKEN_STORAGE_KEY = 'opspulse_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

/**
 * Normalizes backend error responses (including Zod validation field lists)
 * into an Error instance with an optional `details` array.
 */
async function parseResponse(response) {
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const firstDetail = payload?.details?.[0]?.message;
    const message = firstDetail
      ? `${payload.message}: ${firstDetail}`
      : payload?.message || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.details = payload?.details || [];
    throw error;
  }
  return payload.data ?? payload;
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  return parseResponse(response);
}

export const authApi = {
  login: (credentials) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  register: (payload) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => apiRequest('/auth/me'),
};

export const servicesApi = {
  list: () => apiRequest('/services'),
  create: (payload) =>
    apiRequest('/services', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    apiRequest(`/services/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  remove: (id) =>
    apiRequest(`/services/${id}`, {
      method: 'DELETE',
    }),
};

export const incidentsApi = {
  stats: () => apiRequest('/incidents/stats'),
  list: (params = {}) => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) search.set(key, value);
    });
    const query = search.toString();
    return apiRequest(`/incidents${query ? `?${query}` : ''}`);
  },
  create: (payload) =>
    apiRequest('/incidents', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    apiRequest(`/incidents/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  addNote: (id, message) =>
    apiRequest(`/incidents/${id}/timeline`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),
  remove: (id) =>
    apiRequest(`/incidents/${id}`, {
      method: 'DELETE',
    }),
};
