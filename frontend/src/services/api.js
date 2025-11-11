import axios from 'axios';
import toast from '../utils/toast';

// Create axios instance with base URL from environment
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 second timeout
});

// Request retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

// Helper function to check if error is retryable
const isRetryableError = (error) => {
  // Retry on network errors or 5xx server errors
  return (
    !error.response ||
    (error.response.status >= 500 && error.response.status < 600) ||
    error.code === 'ECONNABORTED' ||
    error.code === 'ERR_NETWORK'
  );
};

// Helper function to delay retry
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Initialize retry count
    config.retryCount = config.retryCount || 0;
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Global error handling with retry logic
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Log errors in development mode
    if (import.meta.env.DEV) {
      console.error('API Error:', {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        message: error.message,
        data: error.response?.data,
      });
    }
    
    // Handle 401 errors (unauthorized)
    if (error.response?.status === 401) {
      // Token expired or invalid - clear auth data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Show user-friendly message
      toast.error('Your session has expired. Please log in again.');
      
      // Redirect to login if not already there
      if (window.location.pathname !== '/login' && window.location.pathname !== '/signup') {
        window.location.href = '/login';
      }
      
      return Promise.reject(error);
    }
    
    // Implement retry logic for retryable errors
    if (isRetryableError(error) && originalRequest.retryCount < MAX_RETRIES) {
      originalRequest.retryCount += 1;
      
      // Log retry attempt in development
      if (import.meta.env.DEV) {
        console.log(`Retrying request (${originalRequest.retryCount}/${MAX_RETRIES}):`, originalRequest.url);
      }
      
      // Wait before retrying with exponential backoff
      await delay(RETRY_DELAY * originalRequest.retryCount);
      
      return api(originalRequest);
    }
    
    // Handle specific error codes with user-friendly messages
    if (error.response) {
      const status = error.response.status;
      const errorMessage = error.response.data?.error?.message || error.response.data?.message;
      
      switch (status) {
        case 400:
          toast.error(errorMessage || 'Invalid request. Please check your input.');
          break;
        case 403:
          toast.error('You do not have permission to perform this action.');
          break;
        case 404:
          toast.error(errorMessage || 'The requested resource was not found.');
          break;
        case 409:
          toast.error(errorMessage || 'This resource already exists.');
          break;
        case 429:
          toast.error('Too many requests. Please try again later.');
          break;
        case 500:
        case 502:
        case 503:
        case 504:
          toast.error('Server error. Please try again later.');
          break;
        default:
          if (errorMessage) {
            toast.error(errorMessage);
          }
      }
    } else if (error.code === 'ECONNABORTED') {
      toast.error('Request timeout. Please check your connection and try again.');
    } else if (error.code === 'ERR_NETWORK') {
      toast.error('Network error. Please check your internet connection.');
    } else {
      toast.error('An unexpected error occurred. Please try again.');
    }
    
    return Promise.reject(error);
  }
);

// Authentication API calls
export const authAPI = {
  register: async (userData) => {
    const response = await api.post('/api/auth/register', userData);
    return response.data;
  },
  
  login: async (credentials) => {
    const response = await api.post('/api/auth/login', credentials);
    return response.data;
  },
};

export default api;
