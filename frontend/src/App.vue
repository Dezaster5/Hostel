<!-- frontend/src/App.vue -->
<template>
  <div id="app">
    <Navbar />
    <main class="container mx-auto p-4">
      <router-view /> <!-- This is where routed components will be rendered -->
    </main>
  </div>
</template>

<script setup>
import Navbar from './components/Navbar.vue';
import { onMounted } from 'vue';
import { useAuthStore } from './stores/auth';

const authStore = useAuthStore();

onMounted(() => {
  // Try to initialize auth state when the app loads
  // e.g., check if tokens in localStorage are still valid by fetching profile
  authStore.initializeAuth();
});
</script>

<style>
/* Global styles can remain or be moved to index.css */
</style>
