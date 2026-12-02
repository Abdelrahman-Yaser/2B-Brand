import axios from 'axios';

const baseURL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');

const api = axios.create({
  baseURL,
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('2B_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      const isAuthPage = window.location.pathname.startsWith('/auth');
      localStorage.removeItem('2B_token');
      localStorage.removeItem('2B_user');
      if (!isAuthPage) {
        window.location.href = '/auth/login';
      }
    }
    return Promise.reject(err);
  }
);

// Auth
export const authApi = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
};

// Products
export const productsApi = {
  getAll: (params?: any) => api.get('/products', { params }),
  getFeatured: () => api.get('/products/featured'),
  getOne: (id: string) => api.get(`/products/${id}`),
  create: (data: any) => api.post('/products', data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
};

// Categories
export const categoriesApi = {
  getAll: (gender?: string) => api.get('/categories', { params: { gender } }),
};

// Cart
export const cartApi = {
  get: () => api.get('/cart'),
  addItem: (item: any) => api.post('/cart/items', item),
  updateQuantity: (itemId: string, quantity: number) => api.put(`/cart/items/${itemId}`, { quantity }),
  removeItem: (itemId: string) => api.delete(`/cart/items/${itemId}`),
  clear: () => api.delete('/cart'),
};

// Orders
export const ordersApi = {
  checkout: (data: any) => api.post('/orders/checkout', data),
  getMyOrders: () => api.get('/orders/my'),
  getOne: (id: string) => api.get(`/orders/${id}`),
};
export default api;

// Reviews
export const reviewsApi = {
  getProductReviews: (productId: string, page = 1, limit = 10) =>
    api.get(`/reviews/product/${productId}`, { params: { page, limit } }),
  getMyReview: (productId: string) =>
    api.get(`/reviews/my/${productId}`),
  create: (productId: string, data: { rating: number; comment?: string }) =>
    api.post(`/reviews/product/${productId}`, data),
  update: (id: string, data: { rating?: number; comment?: string }) =>
    api.put(`/reviews/${id}`, data),
  delete: (id: string) =>
    api.delete(`/reviews/${id}`),
  markHelpful: (id: string) =>
    api.patch(`/reviews/${id}/helpful`),
};

// Coupons
export const couponsApi = {
  validate: (code: string, cartTotal: number, productIds?: string[]) =>
    api.post('/coupons/validate', { code, cartTotal, productIds }),
  getAll: () => api.get('/coupons'),
  getStats: () => api.get('/coupons/stats'),
  create: (data: any) => api.post('/coupons', data),
  update: (id: string, data: any) => api.put(`/coupons/${id}`, data),
  toggle: (id: string) => api.patch(`/coupons/${id}/toggle`),
  remove: (id: string) => api.delete(`/coupons/${id}`),
  getUsages: (id: string) => api.get(`/coupons/${id}/usages`),
};

// Wishlist
export const wishlistApi = {
  get:         ()                    => api.get('/wishlist'),
  toggle:      (productId: string)   => api.post(`/wishlist/toggle/${productId}`),
  remove:      (productId: string)   => api.delete(`/wishlist/${productId}`),
  check:       (productId: string)   => api.get(`/wishlist/check/${productId}`),
  checkMany:   (productIds: string[])=> api.post('/wishlist/check-many', { productIds }),
  moveToCart:  (productId: string)   => api.post(`/wishlist/move-to-cart/${productId}`),
  clear:       ()                    => api.delete('/wishlist'),
};

// Analytics
export const analyticsApi = {
  getDashboard:    ()              => api.get('/analytics/dashboard'),
  getRevenueChart: (days = 30)     => api.get(`/analytics/revenue-chart?days=${days}`),
  getTopProducts:  (limit = 8)     => api.get(`/analytics/top-products?limit=${limit}`),
};
export const suppliersApi = {
  getStats: () => api.get('/suppliers/stats'),
  getAll: () => api.get('/suppliers'),
  getOne: (id: string) => api.get(`/suppliers/${id}`),
  create: (data: any) => api.post('/suppliers', data),
  update: (id: string, data: any) => api.put(`/suppliers/${id}`, data),
  remove: (id: string) => api.delete(`/suppliers/${id}`),

  createOrder: (supplierId: string, data: any) => api.post(`/suppliers/${supplierId}/orders`, data),
  updateOrder: (orderId: string, data: any) => api.put(`/suppliers/orders/${orderId}`, data),
  removeOrder: (orderId: string) => api.delete(`/suppliers/orders/${orderId}`),
};
export const inventory = {
  getAll: () => api.get('/inventory'),
  create: (data: any) => api.post('/sell', data),
  update: (id: string, data: any) => api.put(`/item/${id}`, data),
  remove: (id: string) => api.delete(`/item/${id}`),
};