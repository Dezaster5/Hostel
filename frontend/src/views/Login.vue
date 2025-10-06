<template>
  <div class="max-w-md mx-auto mt-10 p-6 bg-white rounded shadow-md">
    <h1 class="text-2xl font-bold mb-6 text-center">Login</h1>
    
    <form @submit.prevent="handleLogin">
      <div class="mb-4">
        <label for="username" class="block text-sm font-medium text-gray-700">Username</label>
        <input 
          type="text" 
          id="username" 
          v-model="username" 
          required
          class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        />
      </div>

      <div class="mb-6">
        <label for="password" class="block text-sm font-medium text-gray-700">Password</label>
        <input 
          type="password" 
          id="password" 
          v-model="password" 
          required
          class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        />
      </div>

      <div v-if="authStore.getAuthError" class="mb-4 text-red-600 text-sm">
        <!-- Display specific error details if available -->
        <p v-for="(error, key) in authStore.getAuthError" :key="key">
            {{ key }}: {{ error.join ? error.join(', ') : error }}
        </p>
      </div>

      <button 
        type="submit" 
        :disabled="authStore.getIsLoading" 
        class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
      >
        {{ authStore.getIsLoading ? 'Logging in...' : 'Login' }}
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useToast } from "vue-toastification";

const router = useRouter();
const authStore = useAuthStore();
const toast = useToast();

const username = ref('');
const password = ref('');

const handleLogin = async () => {
  await authStore.login({ 
    username: username.value, 
    password: password.value 
  });

  if (authStore.isLoggedIn) {
    toast.success("Login successful!");
    router.push({ name: 'Profile' }); // Redirect to profile page on success
  } else {
    // Error handling is done via the watcher on authStore.getAuthError or displayed directly
    toast.error(authStore.getAuthError?.detail || "Login failed. Please check your credentials.");
  }
};
</script> 