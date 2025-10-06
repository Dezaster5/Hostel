<template>
  <nav class="bg-gray-800 p-4 text-white">
    <div class="container mx-auto flex justify-between items-center">
      <router-link to="/" class="text-xl font-bold">HotelApp</router-link>
      <div class="space-x-4">
        <router-link to="/" class="hover:text-gray-300">Home</router-link>
        
        <!-- Show Login/Register if not logged in -->
        <template v-if="!authStore.isLoggedIn">
          <router-link to="/login" class="hover:text-gray-300">Login</router-link>
          <router-link to="/register" class="hover:text-gray-300">Register</router-link>
        </template>

        <!-- Show Profile/Logout if logged in -->
        <template v-else>
           <span v-if="authStore.currentUser" class="text-gray-400">Welcome, {{ authStore.currentUser.username }}</span>
          <router-link to="/profile" class="hover:text-gray-300">Profile</router-link> 
          <!-- Staff Admin Link -->
          <router-link v-if="authStore.isStaff" to="/admin/bookings" class="hover:text-gray-300 font-semibold text-yellow-300">Admin</router-link> 
          <button @click="handleLogout" class="hover:text-gray-300 bg-transparent border-none text-white cursor-pointer">
            Logout
          </button>
        </template>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';
import { useToast } from 'vue-toastification';

const authStore = useAuthStore();
const router = useRouter();
const toast = useToast();

const handleLogout = () => {
  authStore.logout();
  toast.info("You have been logged out.");
  router.push({ name: 'Login' }); // Redirect to login page after logout
};
</script>

<style scoped>
/* Add any specific styles for the navbar here */
.router-link-exact-active {
  @apply text-yellow-400;
}
button {
    padding: 0; /* Reset button padding if needed */
}
</style> 