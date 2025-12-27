import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true
});

export default {
  auth: {
    login: (username, password) => api.post('/auth/login', {username, password}),
    pinLogin: (pin) => api.post('/auth/pin-login', {pin}),
    logout: () => api.post('/auth/logout'),
    me: () => api.get('/auth/me')
  },
  config: {
    get: () => api.get('/config'),
    update: (data) => api.put('/admin/config', data)
  },
  admin: {
    categories: {
      list: () => api.get('/admin/categories'),
      create: (data) => api.post('/admin/categories', data),
      update: (id, data) => api.put(`/admin/categories/${id}`, data),
      delete: (id) => api.delete(`/admin/categories/${id}`)
    },
    dishes: {
      list: () => api.get('/admin/dishes'),
      create: (data) => api.post('/admin/dishes', data),
      update: (id, data) => api.put(`/admin/dishes/${id}`, data),
      delete: (id) => api.delete(`/admin/dishes/${id}`)
    },
    tables: {
      list: () => api.get('/admin/tables'),
      create: (data) => api.post('/admin/tables', data),
      delete: (id) => api.delete(`/admin/tables/${id}`)
    },
    users: {
      list: () => api.get('/admin/users'),
      create: (data) => api.post('/admin/users', data),
      update: (id, data) => api.put(`/admin/users/${id}`, data)
    }
  },
  reception: {
    orders: {
      list: () => api.get('/reception/orders'),
      get: (id) => api.get(`/reception/orders/${id}`),
      update: (id, data) => api.put(`/reception/orders/${id}`, data)
    }
  },
  kitchen: {
    orders: {
      list: () => api.get('/kitchen/orders'),
      updateStatus: (id, status) => api.patch(`/kitchen/orders/${id}/status`, {status})
    }
  },
  customer: {
    menu: (tableNumber) => api.get(`/customer/menu/${tableNumber || ''}`),
    order: (data) => api.post('/customer/orders', data)
  }
};