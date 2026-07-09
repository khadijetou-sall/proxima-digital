import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const projectAPI = {
  getMyProjects: () => api.get('/projects/client'),
  getById: (id) => api.get(`/projects/${id}`),
  getAll: () => api.get('/projects/all'),
  getByType: (type) => api.get(`/projects/type/${type}`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  updateProgress: (id, progress) => api.put(`/projects/${id}/progress`, { progress }),
  updateStatus: (id, status) => api.put(`/projects/${id}/status`, { status }),
  addComment: (id, data) => api.post(`/projects/${id}/comments`, data),
  delete: (id) => api.delete(`/projects/${id}`),
};

export const contactAPI = {
  create: (data) => api.post('/contact', data),
  getAll: () => api.get('/contact'),
  updateStatus: (id, status) => api.put(`/contact/${id}/status`, { status }),
  remove: (id) => api.delete(`/contact/${id}`),
};

export const newsletterAPI = {
  subscribe: (email) => api.post('/newsletter/subscribe', { email }),
  unsubscribe: (email) => api.post('/newsletter/unsubscribe', { email }),
  getAll: () => api.get('/newsletter'),
  remove: (id) => api.delete(`/newsletter/${id}`),
  sendCampaign: (data) => api.post('/newsletter/send', data),
};

export const adminAPI = {
  getClients: () => api.get('/admin/clients'),
  getClientById: (id) => api.get(`/admin/clients/${id}`),
  toggleUserStatus: (id) => api.put(`/admin/clients/${id}/toggle-status`),
  removeClient: (id) => api.delete(`/admin/clients/${id}`),
  getStats: () => api.get('/admin/stats'),
  getRevenueData: () => api.get('/admin/revenue'),
  login: (data) => api.post('/auth/admin/login', data),
  getCollaborators: () => api.get('/admin/collaborators'),
  createCollaborator: (data) => api.post('/admin/collaborators', data),
  removeCollaborator: (id) => api.delete(`/admin/collaborators/${id}`),
};

export const deliverableAPI = {
  getMyDeliverables: () => api.get('/deliverables/client'),
  getByProject: (projectId) => api.get(`/deliverables/project/${projectId}`),
  getAll: () => api.get('/deliverables/all'),
  getById: (id) => api.get(`/deliverables/${id}`),
  create: (data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) formData.append(key, value);
    });
    return api.post('/deliverables', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  validate: (id) => api.put(`/deliverables/${id}/validate`),
  delete: (id) => api.delete(`/deliverables/${id}`),
};

export const quoteAPI = {
  getMyQuotes: () => api.get('/quotes/client'),
  getAll: () => api.get('/quotes/all'),
  getById: (id) => api.get(`/quotes/${id}`),
  create: (data) => api.post('/quotes', data),
  update: (id, data) => api.put(`/quotes/${id}`, data),
  delete: (id) => api.delete(`/quotes/${id}`),
  downloadPdf: (id) => api.get(`/quotes/${id}/pdf`, { responseType: 'blob' }),
  respond: (id, action) => api.post(`/quotes/${id}/respond`, { action }),
  convertToInvoice: (id) => api.post(`/quotes/${id}/convert-to-invoice`),
};

export const invoiceAPI = {
  getMyInvoices: () => api.get('/invoices/client'),
  getAll: () => api.get('/invoices/all'),
  getById: (id) => api.get(`/invoices/${id}`),
  create: (data) => api.post('/invoices', data),
  updateStatus: (id, status) => api.put(`/invoices/${id}/status`, { status }),
  delete: (id) => api.delete(`/invoices/${id}`),
  downloadPdf: (id) => api.get(`/invoices/${id}/pdf`, { responseType: 'blob' }),
};

export const paymentAPI = {
  getMyPayments: () => api.get('/payments/client'),
  getAll: () => api.get('/payments/all'),
  getHistory: () => api.get('/payments/history'),
  create: (data) => api.post('/payments', data),
  createStripeSession: (data) => api.post('/payments/create-stripe-session', data),
};

export const taskAPI = {
  getAll: (params) => api.get('/tasks', { params }),
  getById: (id) => api.get(`/tasks/${id}`),
  create: (data) => api.post('/tasks', data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  delete: (id) => api.delete(`/tasks/${id}`),
};

export const notificationAPI = {
  getMyNotifications: () => api.get('/notifications'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
};

export const profileAPI = {
  getProfile: () => api.get('/profile'),
  updateProfile: (data) => api.put('/profile', data),
  updatePassword: (data) => api.put('/profile/password', data),
};

export const contractAPI = {
  getMyContracts: () => api.get('/contracts/client'),
  getAll: () => api.get('/contracts/all'),
  getById: (id) => api.get(`/contracts/${id}`),
  create: (data) => api.post('/contracts', data),
  update: (id, data) => api.put(`/contracts/${id}`, data),
  sign: (id, data) => api.post(`/contracts/${id}/sign`, data),
  delete: (id) => api.delete(`/contracts/${id}`),
};

export const documentAPI = {
  getMyDocuments: () => api.get('/documents/client'),
  getAll: () => api.get('/documents/all'),
  getById: (id) => api.get(`/documents/${id}`),
  create: (data) => api.post('/documents', data),
  delete: (id) => api.delete(`/documents/${id}`),
};

export const partnerAPI = {
  getAll: () => api.get('/partners/all'),
  getById: (id) => api.get(`/partners/${id}`),
  apply: (data) => api.post('/partners/apply', data),
  updateStatus: (id, status) => api.put(`/partners/${id}/status`, { status }),
  update: (id, data) => api.put(`/partners/${id}`, data),
  delete: (id) => api.delete(`/partners/${id}`),
  getStats: () => api.get('/partners/stats'),
};

export default api;
