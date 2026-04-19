import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// Add a request interceptor to include JWT token
api.interceptors.request.use(
  (config) => {
    let token = localStorage.getItem('token');
    
    if (token && token !== 'undefined' && token !== 'null') {
      // Clean the token just in case it was stored with quotes or 'Bearer' prefix
      token = token.trim().replace(/^['"]|['"]$/g, '');
      if (token.startsWith('Bearer ')) {
        token = token.slice(7);
      }
      
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      console.warn(`No valid token found in localStorage for request to ${config.url}`);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle 401s
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear invalid token
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Only redirect if we're not already on the login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
