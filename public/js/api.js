/**
 * API SERVICE MODULE - BÌNH STORE
 * Đóng gói toàn bộ các hàm gọi RESTful API với fetch & async/await
 */

// Nếu mở bằng Live Server (port 5500, 5501...) hoặc giao thức file, kết nối về máy chủ backend cổng 5000
const API_BASE_URL = (window.location.protocol.startsWith('file') || (window.location.port && window.location.port !== '5000'))
  ? 'http://localhost:5000'
  : '';

const api = {
  // Lấy token từ localStorage
  getToken() {
    return localStorage.getItem('bs_token');
  },

  // Thiết lập header mặc định
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
    };
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  },

  // Phương thức gọi HTTP chung
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: this.getHeaders(),
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || `Lỗi yêu cầu: ${response.status}`);
      }
      return data;
    } catch (error) {
      console.error(`[API Error] ${endpoint}:`, error.message);
      throw error;
    }
  },

  // --- SẢN PHẨM & DANH MỤC ---
  getProducts(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/api/products?${queryString}`);
  },

  getProductDetail(identifier) {
    return this.request(`/api/products/${identifier}`);
  },

  // BẮT BUỘC: 5 sản phẩm đề xuất (Cùng danh mục -> Độ tuổi -> Bán chạy)
  getRecommendations(productId) {
    return this.request(`/api/products/${productId}/recommendations`);
  },

  getFeaturedProducts() {
    return this.request('/api/products/featured');
  },

  getCategoryTabs() {
    return this.request('/api/products/category-tabs');
  },

  getCategories() {
    return this.request('/api/categories');
  },

  addReview(productId, reviewData) {
    return this.request(`/api/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });
  },

  checkCanReview(productId) {
    return this.request(`/api/products/${productId}/can-review`);
  },

  // --- ĐƠN HÀNG ---
  createOrder(orderData) {
    return this.request('/api/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  },

  getMyOrders() {
    return this.request('/api/orders/my-orders');
  },

  addOrderReview(orderId, reviewData) {
    return this.request(`/api/orders/${encodeURIComponent(orderId)}/reviews`, {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });
  },

  lookupOrder(orderCode) {
    return this.request(`/api/orders/lookup/${orderCode}`);
  },

  // --- XÁC THỰC NGƯỜI DÙNG ---
  login(credentials) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  register(userData) {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  getMe() {
    return this.request('/api/auth/me');
  },

  // --- QUẢN TRỊ (ADMIN) ---
  getAdminStats() {
    return this.request('/api/admin/stats');
  },

  getAdminEmployees() {
    return this.request('/api/admin/employees');
  },

  getAdminCustomers(limit = 500) {
    return this.request(`/api/admin/customers?limit=${encodeURIComponent(limit)}`);
  },

  createAdminEmployee(employeeData) {
    return this.request('/api/admin/employees', {
      method: 'POST',
      body: JSON.stringify(employeeData),
    });
  },

  deleteAdminEmployee(employeeId) {
    return this.request(`/api/admin/employees/${encodeURIComponent(employeeId)}`, {
      method: 'DELETE',
    });
  },

  getAdminOrders(status = '', limit = 200) {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (limit) params.append('limit', limit);
    const q = params.toString() ? `?${params.toString()}` : '';
    return this.request(`/api/admin/orders${q}`);
  },

  updateOrderStatus(orderId, statusData) {
    return this.request(`/api/admin/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify(statusData),
    });
  },

  createProduct(productData) {
    return this.request('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  },

  updateProduct(productId, productData) {
    return this.request(`/api/admin/products/${productId}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  },

  deleteProduct(productId) {
    return this.request(`/api/admin/products/${productId}`, {
      method: 'DELETE',
    });
  },

  uploadProductImage(files) {
    const formData = new FormData();
    const fileList = Array.isArray(files) || files instanceof FileList ? Array.from(files) : [files];
    fileList.forEach(file => {
      formData.append('images', file);
    });
    const url = `${API_BASE_URL}/api/admin/upload`;
    const token = this.getToken();
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return fetch(url, {
      method: 'POST',
      headers,
      body: formData,
    }).then(async res => {
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        if (res.status === 404 || text.includes('Cannot POST')) {
          throw new Error('Máy chủ chưa nạp route upload mới. Vui lòng tắt terminal và chạy lại "npm start"!');
        }
        throw new Error(`Lỗi máy chủ (${res.status}): ${text.replace(/<[^>]*>/g, '').trim().substring(0, 100)}`);
      }
      if (!res.ok) throw new Error(data.message || `Lỗi yêu cầu: ${res.status}`);
      return data;
    });
  },

  deleteProductImage(imagePath) {
    return this.request('/api/admin/delete-image', {
      method: 'POST',
      body: JSON.stringify({ imagePath }),
    });
  },
};

window.bsApi = api;
