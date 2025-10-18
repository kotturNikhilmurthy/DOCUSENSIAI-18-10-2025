import axios from 'axios';

// API base configuration
const api = axios.create({
  baseURL: 'http://localhost:5000/api', // Backend API URL
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for auth token
api.interceptors.request.use(
  (config) => {
    // Try both token keys for compatibility
    const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear all auth-related data
      localStorage.removeItem('auth_token');
      localStorage.removeItem('token');
      localStorage.removeItem('user_name');
      localStorage.removeItem('user_email');
      localStorage.removeItem('user_picture');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Mock data for development
export const mockDocuments = [
  {
    id: '1',
    type: 'Invoice',
    vendor: 'Acme Corp',
    date: '2025-10-10',
    confidence: 95,
    status: 'processed',
    thumbnail: '/placeholder.svg',
  },
  {
    id: '2',
    type: 'Purchase Order',
    vendor: 'Tech Solutions',
    date: '2025-10-12',
    confidence: 88,
    status: 'pending',
    thumbnail: '/placeholder.svg',
  },
  {
    id: '3',
    type: 'Receipt',
    vendor: 'Office Supplies Inc',
    date: '2025-10-14',
    confidence: 72,
    status: 'review',
    thumbnail: '/placeholder.svg',
  },
];

export const mockStats = {
  totalDocs: 1248,
  pendingValidations: 23,
  automatedRate: 94.5,
  errorRate: 2.1,
};

export const mockAnalytics = {
  docsPerDay: [
    { date: '2025-10-01', count: 45 },
    { date: '2025-10-02', count: 52 },
    { date: '2025-10-03', count: 38 },
    { date: '2025-10-04', count: 61 },
    { date: '2025-10-05', count: 49 },
    { date: '2025-10-06', count: 55 },
    { date: '2025-10-07', count: 58 },
  ],
  topVendors: [
    { vendor: 'Acme Corp', count: 145 },
    { vendor: 'Tech Solutions', count: 98 },
    { vendor: 'Office Supplies Inc', count: 76 },
    { vendor: 'Global Logistics', count: 54 },
  ],
  errorCategories: [
    { category: 'Missing Fields', count: 12 },
    { category: 'Invalid Format', count: 8 },
    { category: 'Low Confidence', count: 15 },
    { category: 'Duplicate Entry', count: 5 },
  ],
  avgProcessingTime: [
    { date: '2025-10-01', time: 2.3 },
    { date: '2025-10-02', time: 2.1 },
    { date: '2025-10-03', time: 2.5 },
    { date: '2025-10-04', time: 2.2 },
    { date: '2025-10-05', time: 2.0 },
    { date: '2025-10-06', time: 2.4 },
    { date: '2025-10-07', time: 2.1 },
  ],
};

// API calls - connected to backend
export const uploadDocument = async (file: File) => {
  const formData = new FormData();
  formData.append('document', file);
  
  const { data } = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return data.data;
};

export const getDocuments = async (filters = {}) => {
  const { data } = await api.get('/docs', { params: filters });
  return data.data;
};

export const getDocumentById = async (id: string) => {
  const { data } = await api.get(`/docs/${id}`);
  return data.data;
};

export const getAnalytics = async () => {
  const { data } = await api.get('/analytics');
  return data.data;
};

export const saveCorrections = async (docId: string, corrections: any) => {
  const { data } = await api.post(`/docs/${docId}/corrections`, { corrections });
  return data;
};

export const updateDocumentStatus = async (docId: string, status: string) => {
  const { data } = await api.patch(`/docs/${docId}/status`, { status });
  return data;
};

export const login = async (email: string, password: string) => {
  const { data } = await api.post('/auth/login', { email, password });
  if (data.success) {
    localStorage.setItem('token', data.data.token);
  }
  return data.data;
};

export const getDashboardStats = async () => {
  const { data } = await api.get('/analytics/dashboard');
  return data.data;
};

export const deleteDocument = async (docId: string) => {
  const { data } = await api.delete(`/docs/${docId}`);
  return data;
};

export const exportDocument = async (docId: string, format: 'csv' | 'json' = 'csv') => {
  const response = await api.get(`/docs/${docId}/export?format=${format}`, {
    responseType: format === 'csv' ? 'blob' : 'json'
  });
  
  if (format === 'csv') {
    // Create download link for CSV
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `document-${docId}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
  
  return response.data;
};

export const getAuditLogs = async () => {
  try {
    const { data } = await api.get('/audit');
    return data.data || [];
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    return [];
  }
};

export default api;
