<template>
  <div class="max-w-md mx-auto mt-10 p-6 bg-white rounded shadow-md">
    <h1 class="text-2xl font-bold mb-6 text-center">Register</h1>
    
    <form @submit.prevent="handleRegister">
      <div class="mb-4">
        <label for="username" class="block text-sm font-medium text-gray-700">Username</label>
        <input type="text" id="username" v-model="formData.username" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
      </div>

      <div class="mb-4">
        <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
        <input type="email" id="email" v-model="formData.email" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
      </div>
      
      <div class="mb-4">
        <label for="first_name" class="block text-sm font-medium text-gray-700">First Name (Optional)</label>
        <input type="text" id="first_name" v-model="formData.first_name" class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
      </div>
      
      <div class="mb-4">
        <label for="last_name" class="block text-sm font-medium text-gray-700">Last Name (Optional)</label>
        <input type="text" id="last_name" v-model="formData.last_name" class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
      </div>

      <div class="mb-4">
        <label for="password" class="block text-sm font-medium text-gray-700">Password</label>
        <input type="password" id="password" v-model="formData.password" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
      </div>

      <div class="mb-6">
        <label for="passwordConfirm" class="block text-sm font-medium text-gray-700">Confirm Password</label>
        <input type="password" id="passwordConfirm" v-model="formData.passwordConfirm" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
        <p v-if="passwordMismatch" class="text-red-600 text-sm mt-1">Passwords do not match.</p>
      </div>

      <!-- Error Display Area -->
      <div v-if="authStore.getAuthError" class="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded">
         <p class="font-semibold mb-2">Registration Error:</p>
         <ul>
           <!-- Display non_field_errors or detail first -->
           <li v-if="authStore.getAuthError.non_field_errors">
             {{ authStore.getAuthError.non_field_errors.join(', ') }}
           </li>
           <li v-else-if="authStore.getAuthError.detail && !Object.keys(authStore.getAuthError).some(k => k !== 'detail')">
             {{ authStore.getAuthError.detail }}
           </li>
           <!-- Then display field-specific errors -->
           <template v-for="(errors, field) in authStore.getAuthError">
             <li v-if="field !== 'detail' && field !== 'non_field_errors'" :key="field">
               <strong class="capitalize">{{ field.replace('_',' ') }}:</strong> {{ Array.isArray(errors) ? errors.join(', ') : errors }}
             </li>
           </template>
         </ul>
      </div>

      <button 
        type="submit" 
        :disabled="authStore.getIsLoading || passwordMismatch" 
        class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
      >
        {{ authStore.getIsLoading ? 'Registering...' : 'Register' }}
      </button>
    </form>

    <p class="mt-4 text-center text-sm text-gray-600">
      Already have an account? 
      <router-link :to="{ name: 'Login' }" class="font-medium text-indigo-600 hover:text-indigo-500">
        Login here
      </router-link>
    </p>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useToast } from "vue-toastification";

const router = useRouter();
const authStore = useAuthStore();
const toast = useToast();

const formData = reactive({
  username: '',
  email: '',
  password: '',
  passwordConfirm: '',
  first_name: '',
  last_name: ''
});

const passwordMismatch = computed(() => {
  return formData.password && formData.passwordConfirm && formData.password !== formData.passwordConfirm;
});

const handleRegister = async () => {
  if (passwordMismatch.value) {
    toast.error("Passwords do not match.");
    return;
  }

  // Clear previous errors
  authStore.authError = null; 

  // Prepare data, excluding passwordConfirm
  const registrationData = { ...formData };
  delete registrationData.passwordConfirm;

  await authStore.register(registrationData);

  if (!authStore.getAuthError) {
    toast.success("Registration successful! Please log in.");
    router.push({ name: 'Login' }); // Redirect to login page after successful registration
  } else {
    // Error message displayed clearly within the form now.
    // Toast provides a general notification.
    toast.error("Registration failed. Please check the errors shown on the form.");
    console.error("Registration failed details:", authStore.getAuthError);
  }
};
</script> 