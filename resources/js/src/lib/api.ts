// API Service for Finance App
const API_BASE_URL = '/api';

// Token management
let authToken: string | null = localStorage.getItem('auth_token');

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (token) {
    localStorage.setItem('auth_token', token);
  } else {
    localStorage.removeItem('auth_token');
  }
};

export const getAuthToken = () => authToken;

// Helper function for API calls
const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...options.headers,
  };

  if (authToken) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'API Error');
  }

  return data;
};

// Auth API
export const authApi = {
  register: async (name: string, email: string, password: string, password_confirmation: string) => {
    const data = await apiCall('/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, password_confirmation }),
    });
    setAuthToken(data.token);
    return data;
  },

  login: async (email: string, password: string) => {
    const data = await apiCall('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(data.token);
    return data;
  },

  logout: async () => {
    await apiCall('/logout', { method: 'POST' });
    setAuthToken(null);
  },

  getUser: async () => {
    return await apiCall('/user');
  },

  updateProfile: async (name?: string, email?: string) => {
    return await apiCall('/user/profile', {
      method: 'PUT',
      body: JSON.stringify({ name, email }),
    });
  },

  updatePassword: async (current_password: string, password: string, password_confirmation: string) => {
    return await apiCall('/user/password', {
      method: 'PUT',
      body: JSON.stringify({ current_password, password, password_confirmation }),
    });
  },

  updateAvatar: async (file: File) => {
    const formData = new FormData();
    formData.append('avatar', file);

    const headers: HeadersInit = {
      'Accept': 'application/json',
    };

    if (authToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${authToken}`;
    }

    const response = await fetch(`${API_BASE_URL}/user/avatar`, {
      method: 'POST',
      headers,
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to upload avatar');
    }

    return data;
  },

  deleteAvatar: async () => {
    return await apiCall('/user/avatar', {
      method: 'DELETE',
    });
  },
};

// Dashboard API
export const dashboardApi = {
  getSummary: async () => {
    return await apiCall('/dashboard');
  },
};

// Income API
export interface IncomeInput {
  date: string;
  source: string;
  category: string;
  amount: number;
  notes?: string;
}

export const incomeApi = {
  getAll: async () => {
    return await apiCall('/incomes');
  },

  getSummary: async () => {
    return await apiCall('/incomes/summary');
  },

  getOne: async (id: number) => {
    return await apiCall(`/incomes/${id}`);
  },

  create: async (data: IncomeInput) => {
    return await apiCall('/incomes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: number, data: Partial<IncomeInput>) => {
    return await apiCall(`/incomes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return await apiCall(`/incomes/${id}`, {
      method: 'DELETE',
    });
  },
};

// Expense API
export interface ExpenseInput {
  date: string;
  description: string;
  category: string;
  amount: number;
  notes?: string;
}

export const expenseApi = {
  getAll: async () => {
    return await apiCall('/expenses');
  },

  getSummary: async () => {
    return await apiCall('/expenses/summary');
  },

  getOne: async (id: number) => {
    return await apiCall(`/expenses/${id}`);
  },

  create: async (data: ExpenseInput) => {
    return await apiCall('/expenses', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: number, data: Partial<ExpenseInput>) => {
    return await apiCall(`/expenses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return await apiCall(`/expenses/${id}`, {
      method: 'DELETE',
    });
  },
};

// Target API
export interface TargetInput {
  name: string;
  category: string;
  target_amount: number;
  current_amount?: number;
  deadline: string;
  notification_enabled?: boolean;
  notes?: string;
}

export const targetApi = {
  getAll: async () => {
    return await apiCall('/targets');
  },

  getSummary: async () => {
    return await apiCall('/targets/summary');
  },

  getOne: async (id: number) => {
    return await apiCall(`/targets/${id}`);
  },

  create: async (data: TargetInput) => {
    return await apiCall('/targets', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: number, data: Partial<TargetInput>) => {
    return await apiCall(`/targets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number) => {
    return await apiCall(`/targets/${id}`, {
      method: 'DELETE',
    });
  },
};

// Notification API
export const notificationApi = {
  getAll: async () => {
    return await apiCall('/notifications');
  },

  getUnreadCount: async () => {
    return await apiCall('/notifications/unread-count');
  },

  markAsRead: async (id: number) => {
    return await apiCall(`/notifications/${id}/read`, {
      method: 'PUT',
    });
  },

  markAllAsRead: async () => {
    return await apiCall('/notifications/mark-all-read', {
      method: 'PUT',
    });
  },

  delete: async (id: number) => {
    return await apiCall(`/notifications/${id}`, {
      method: 'DELETE',
    });
  },

  clearAll: async () => {
    return await apiCall('/notifications', {
      method: 'DELETE',
    });
  },
};

export default {
  auth: authApi,
  dashboard: dashboardApi,
  income: incomeApi,
  expense: expenseApi,
  target: targetApi,
  notification: notificationApi,
};
