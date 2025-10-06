import { defineStore } from 'pinia';
// import axios from 'axios'; // No longer use global axios directly
import apiClient from '../api/axiosConfig'; // Import the configured Axios instance

// Define the base URL for your Django API
// const API_BASE_URL = 'http://localhost:8000/api'; // Base URL is now set in apiClient

export const useAuthStore = defineStore('auth', {
  state: () => ({
    accessToken: localStorage.getItem('accessToken') || null,
    refreshToken: localStorage.getItem('refreshToken') || null,
    user: JSON.parse(localStorage.getItem('user')) || null, // Store user profile info
    isAuthenticated: !!localStorage.getItem('accessToken'),
    authError: null, // To store login/registration errors
    isLoading: false, // To track loading state
  }),

  getters: {
    isLoggedIn: (state) => state.isAuthenticated,
    currentUser: (state) => state.user,
    isStaff: (state) => state.user?.is_staff || false,
    getAuthError: (state) => state.authError,
    getIsLoading: (state) => state.isLoading,
  },

  actions: {
    setTokens(access, refresh) {
      this.accessToken = access;
      this.refreshToken = refresh;
      this.isAuthenticated = true;
      localStorage.setItem('accessToken', access);
      localStorage.setItem('refreshToken', refresh);
    },

    setUser(userData) {
      this.user = userData;
      localStorage.setItem('user', JSON.stringify(userData));
      console.log('User state updated:', this.user);
    },

    clearAuth() {
      this.accessToken = null;
      this.refreshToken = null;
      this.user = null;
      this.isAuthenticated = false;
      this.authError = null;
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    },

    async login(credentials) {
      this.isLoading = true;
      this.authError = null;
      try {
        // Use apiClient instead of axios
        const response = await apiClient.post('/token/', credentials);
        this.setTokens(response.data.access, response.data.refresh);
        await this.fetchProfile(); // Fetch profile after successful login
        console.log('Login successful');
      } catch (error) {
        console.error('Login failed:', error.response?.data || error.message);
        this.authError = error.response?.data || { detail: 'Login failed. Please check credentials.' };
        this.clearAuth();
      } finally {
        this.isLoading = false;
      }
    },

    async register(userData) {
      this.isLoading = true;
      this.authError = null;
      try {
        // Use apiClient instead of axios
        const response = await apiClient.post('/accounts/register/', userData);
        console.log('Registration successful:', response.data);
      } catch (error) {
        console.error('Registration failed:', error.response?.data || error.message);
        this.authError = error.response?.data || { detail: 'Registration failed.' };
      } finally {
        this.isLoading = false;
      }
    },

    async fetchProfile() {
      if (!this.accessToken) return; 
      this.isLoading = true;
      try {
        // Use apiClient instead of axios - headers are handled by interceptor
        const response = await apiClient.get('/accounts/profile/');
        this.setUser(response.data);
        console.log('Profile fetched:', response.data);
      } catch (error) {
        console.error('Failed to fetch profile:', error.response?.data || error.message);
        // Error handling (including 401) is now primarily handled by the interceptor
        // We might still need specific logic here if fetchProfile itself fails after retries
        if (error.message === 'Authentication required after token refresh failure.') {
             this.authError = { detail: 'Session expired. Please log in again.' };
        } else if (error.response?.status !== 401) { // Don't overwrite authError if interceptor handles 401
             this.authError = error.response?.data || { detail: 'Failed to fetch profile.' };
        }
      } finally {
        this.isLoading = false;
      }
    },

    async refreshTokenAction() {
      if (!this.refreshToken) {
        this.clearAuth();
        return false;
      }
      // Don't set isLoading here, as it might interfere with the interceptor logic
      // this.isLoading = true; 
      try {
        // Use apiClient - Interceptor should prevent loop if this specific request fails
        const response = await apiClient.post('/token/refresh/', {
          refresh: this.refreshToken
        });
        this.setTokens(response.data.access, this.refreshToken); 
        console.log('Token refreshed successfully by action');
        return true;
      } catch (error) {
        console.error('Token refresh action failed:', error.response?.data || error.message);
        this.clearAuth(); // Clear auth if refresh fails
        return false;
      } 
      // finally { this.isLoading = false; }
    },
    
    // attemptRefreshOrLogout is now largely handled by the interceptor, 
    // keep it simple or remove if interceptor covers all cases
    // async attemptRefreshOrLogout() { ... },

    logout() {
      console.log('Logging out');
      this.clearAuth();
    },
    
    async initializeAuth() {
        if (this.accessToken) {
            await this.fetchProfile(); 
        } 
    },
    
    async updateProfile(profileData) {
        if (!this.accessToken) return; 
        this.isLoading = true;
        this.authError = null;
        try {
            // Use apiClient instead of axios
            const response = await apiClient.put('/accounts/profile/', profileData);
            this.setUser(response.data); 
            console.log('Profile updated:', response.data);
        } catch (error) {
            console.error('Failed to update profile:', error.response?.data || error.message);
            this.authError = error.response?.data || { detail: 'Failed to update profile.' };
            if (error.message === 'Authentication required after token refresh failure.') {
                 this.authError = { detail: 'Session expired. Please log in again.' };
            } else if (error.response?.status !== 401) {
                 this.authError = error.response?.data || { detail: 'Failed to update profile.' };
            }
        } finally {
            this.isLoading = false;
        }
    },

    // Action to change user password
    async changePassword(passwordData) {
        if (!this.accessToken) {
            throw new Error("Authentication required.");
        }
        // Set authError to null before attempt
        this.authError = null; 
        try {
            // Use apiClient for the PUT request
            const response = await apiClient.put('/accounts/password/change/', passwordData);
            console.log('Password change successful:', response.data);
            // Optionally: Force re-login or update tokens if backend requires it, though typically not needed for password change.
            return response.data;
        } catch (error) {
            console.error('Password change failed:', error.response?.data || error.message);
            this.authError = error.response?.data || { detail: 'Failed to change password.' };
             // Interceptor should handle 401, but re-throw for the component to catch
            if (error.message === 'Authentication required after token refresh failure.') {
                 this.authError = { detail: 'Session expired. Please log in again.' };
            } else if (error.response?.status !== 401) {
                 this.authError = error.response?.data || { detail: 'Failed to change password.' };
            }
            throw this.authError; // Re-throw the error so the component can catch it
        }
        // No finally block setting loading=false, as the component handles its own loading state for this action
    }
  },
}); 