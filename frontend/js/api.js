// Axios API Instance Configuration
const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach Bearer JWT Token automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ecommerce_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle Unauthorized 401 & Expiry
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token if invalid or expired (unless on login page)
      if (!window.location.pathname.includes('login.html')) {
        localStorage.removeItem('ecommerce_token');
        localStorage.removeItem('ecommerce_user');
      }
    }
    return Promise.reject(error);
  }
);
