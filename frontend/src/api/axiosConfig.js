import axios from 'axios';
import { useAuthStore } from '../stores/auth'; // Import Pinia store
import router from '../router'; // Import router for redirects

// Define the base URL for your Django API
const API_BASE_URL = 'http://localhost:8000/api'; 

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  }
});

let isRefreshing = false; // Flag to prevent multiple refresh attempts simultaneously
let failedQueue = []; // Queue to hold requests that failed while token was refreshing

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request Interceptor: Add Authorization header
apiClient.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore(); // Access store inside interceptor
    const token = authStore.accessToken;
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle 401 errors and token refresh
apiClient.interceptors.response.use(
  (response) => {
    // Any status code that lie within the range of 2xx cause this function to trigger
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const authStore = useAuthStore(); // Access store inside interceptor

    // Check if error is 401 and it's not a refresh token request itself
    if (error.response?.status === 401 && originalRequest.url !== '/token/refresh/') {
        
      if (isRefreshing) {
        // If token is already refreshing, queue the original request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers['Authorization'] = 'Bearer ' + token;
          return apiClient(originalRequest); // Retry with new token
        }).catch(err => {
          return Promise.reject(err); // Propagate the error if queue processing fails
        });
      }

      isRefreshing = true; // Mark that we are refreshing
      originalRequest._retry = true; // Mark request as retried

      try {
        console.log('Attempting token refresh...');
        const refreshedSuccessfully = await authStore.refreshTokenAction();

        if (refreshedSuccessfully) {
          console.log('Token refresh successful. Retrying original request.');
          // Update header for the original request being retried
          originalRequest.headers['Authorization'] = `Bearer ${authStore.accessToken}`;
          processQueue(null, authStore.accessToken); // Process queue with new token
          return apiClient(originalRequest); // Retry the original request
        } else {
           // Refresh failed in store action (already logged out)
          console.error('Token refresh failed in store action. Redirecting to login.');
          processQueue(new Error('Token refresh failed'), null); // Process queue with error
          router.push({ name: 'Login' }); // Redirect to login
          return Promise.reject(new Error('Token refresh failed')); 
        }
      } catch (refreshError) {
        console.error('Error during token refresh attempt:', refreshError);
        processQueue(refreshError, null); // Process queue with error
        authStore.logout(); // Ensure logout if any error occurs during refresh
        router.push({ name: 'Login' });
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false; // Reset refreshing flag
      }
    }

    // For errors other than 401, just reject
    return Promise.reject(error);
  }
);

export default apiClient; 