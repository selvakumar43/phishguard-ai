const BASE_URL = 'http://localhost:8080/api';

let token = localStorage.getItem('phishguard_token') || null;
let currentUser = null;

try {
  const storedUser = localStorage.getItem('phishguard_user');
  if (storedUser) {
    currentUser = JSON.parse(storedUser);
  }
} catch (e) {
  localStorage.removeItem('phishguard_user');
}

const getHeaders = (isMultipart = false) => {
  const headers = {};
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (response) => {
  if (response.status === 401) {
    api.logout();
    throw new Error('Session expired. Please log in again.');
  }

  const data = await response.json().catch(() => ({}));
  
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong. Please try again.');
  }
  
  return data;
};

export const api = {
  setToken: (newToken, user) => {
    token = newToken;
    currentUser = user;
    if (newToken) {
      localStorage.setItem('phishguard_token', newToken);
      localStorage.setItem('phishguard_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('phishguard_token');
      localStorage.removeItem('phishguard_user');
    }
  },

  getToken: () => token,
  getCurrentUser: () => currentUser,
  isAuthenticated: () => !!token,

  register: async (name, email, password) => {
    const response = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ name, email, password }),
    });
    const data = await handleResponse(response);
    api.setToken(data.token, { id: data.id, name: data.name, email: data.email });
    return data;
  },

  login: async (email, password) => {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email, password }),
    });
    const data = await handleResponse(response);
    api.setToken(data.token, { id: data.id, name: data.name, email: data.email });
    return data;
  },

  logout: () => {
    api.setToken(null, null);
    window.dispatchEvent(new Event('auth-change'));
  },

  analyzeText: async (text) => {
    const response = await fetch(`${BASE_URL}/analysis/analyze`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ text }),
    });
    return handleResponse(response);
  },

  analyzeFile: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(`${BASE_URL}/analysis/upload`, {
      method: 'POST',
      headers: getHeaders(true),
      body: formData,
    });
    return handleResponse(response);
  },

  getHistory: async (search = '', page = 0, size = 10) => {
    const query = new URLSearchParams({ search, page, size });
    const response = await fetch(`${BASE_URL}/analysis/history?${query}`, {
      method: 'GET',
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  getDetails: async (id) => {
    const response = await fetch(`${BASE_URL}/analysis/${id}`, {
      method: 'GET',
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  deleteRecord: async (id) => {
    const response = await fetch(`${BASE_URL}/analysis/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  getDashboardStats: async () => {
    const response = await fetch(`${BASE_URL}/dashboard/stats`, {
      method: 'GET',
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  getProfile: async () => {
    const response = await fetch(`${BASE_URL}/users/profile`, {
      method: 'GET',
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  updateProfile: async (name) => {
    const response = await fetch(`${BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ name }),
    });
    const data = await handleResponse(response);
    // Update local user details name
    if (currentUser) {
      currentUser.name = name;
      localStorage.setItem('phishguard_user', JSON.stringify(currentUser));
    }
    return data;
  },

  changePassword: async (oldPassword, newPassword) => {
    const response = await fetch(`${BASE_URL}/users/password`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ oldPassword, newPassword }),
    });
    return handleResponse(response);
  },
};
export default api;
