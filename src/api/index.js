/**
 * Central API helper for the Canteen App.
 * Reads JWT from localStorage and attaches it as a Bearer token.
 */

const BASE_URL = '/api';

function getToken() {
  return localStorage.getItem('canteen_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }

  return data;
}

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (user) => request('/auth/register', { method: 'POST', body: JSON.stringify(user) }),
  resetPassword: (data) => request('/auth/reset', { method: 'POST', body: JSON.stringify(data) }),
  getProfile: () => request('/auth/me'),
};

// ── Canteens ─────────────────────────────────────────────────────────────────
export const canteensAPI = {
  getAll: () => request('/canteens'),
};

// ── Menu ─────────────────────────────────────────────────────────────────────
export const menuAPI = {
  getByCanteen: (canteenId) => request(`/menu/${canteenId}`),
};

// ── Orders ───────────────────────────────────────────────────────────────────
export const ordersAPI = {
  place: (body) => request('/orders', { method: 'POST', body: JSON.stringify(body) }),
  getMyOrders: () => request('/orders/my'),
  getById: (orderId) => request(`/orders/${orderId}`),
  confirmPayment: (orderId) => request(`/orders/${orderId}/pay`, { method: 'POST' }),
  advanceStatus: (orderId) => request(`/orders/${orderId}/advance`, { method: 'POST' }),
};

// ── Admin ────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getUsers: () => request('/admin/users'),
  updateUserStatus: (userId, status) => request(`/admin/users/${userId}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  getCanteenOrders: (canteenId) => request(`/admin/canteens/${canteenId}/orders`),
};
