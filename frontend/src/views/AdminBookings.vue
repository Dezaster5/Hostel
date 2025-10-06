<template>
  <div class="container mx-auto mt-6">
    <h1 class="text-2xl font-bold mb-4">Admin - All Bookings</h1>
    <div v-if="loading" class="text-center">
      <p>Loading all bookings...</p>
    </div>
    <div v-else-if="error" class="text-red-500 p-4 bg-red-100 border border-red-300 rounded">
      <p>Error loading bookings: {{ error }}</p>
    </div>
    <div v-else-if="bookings.length === 0" class="text-gray-500">
        <p>No bookings found.</p>
    </div>
    <div v-else class="overflow-x-auto shadow-md rounded-lg">
      <table class="min-w-full text-sm text-left text-gray-500">
        <thead class="text-xs text-gray-700 uppercase bg-gray-100">
          <tr>
            <th scope="col" class="px-6 py-3">ID</th>
            <th scope="col" class="px-6 py-3">User</th>
            <th scope="col" class="px-6 py-3">Room</th>
            <th scope="col" class="px-6 py-3">Hotel</th>
            <th scope="col" class="px-6 py-3">Check-in</th>
            <th scope="col" class="px-6 py-3">Check-out</th>
            <th scope="col" class="px-6 py-3">Status</th>
            <th scope="col" class="px-6 py-3">Total Price</th>
            <th scope="col" class="px-6 py-3">Booked At</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="booking in bookings" :key="booking.id" class="bg-white border-b hover:bg-gray-50">
            <td class="px-6 py-4">{{ booking.id }}</td>
            <td class="px-6 py-4">{{ booking.user?.username || 'N/A' }} ({{ booking.user?.email }})</td>
            <td class="px-6 py-4">{{ booking.room?.name || 'N/A' }}</td>
            <td class="px-6 py-4">{{ booking.room?.hotel_name || 'N/A' }}</td>
            <td class="px-6 py-4">{{ formatDate(booking.check_in) }}</td>
            <td class="px-6 py-4">{{ formatDate(booking.check_out) }}</td>
            <td class="px-6 py-4"><span :class="statusClass(booking.status)">{{ booking.status }}</span></td>
            <td class="px-6 py-4">${{ booking.total_price }}</td>
            <td class="px-6 py-4">{{ formatDateTime(booking.created_at) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import apiClient from '../api/axiosConfig';
import { useAuthStore } from '../stores/auth';
import { formatDate, formatDateTime, statusClass } from '../utils/formatters';

const authStore = useAuthStore();
const bookings = ref([]);
const loading = ref(false);
const error = ref(null);

const fetchAllBookings = async () => {
  // Ensure user is staff before attempting fetch (belt-and-suspenders)
  if (!authStore.isStaff) {
      error.value = "Access denied.";
      return;
  }
  loading.value = true;
  error.value = null;
  try {
    const response = await apiClient.get('/bookings/all/');
    bookings.value = response.data;
  } catch (err) {
    console.error("Failed to fetch all bookings:", err);
    error.value = err.response?.data?.detail || "Could not load booking information.";
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchAllBookings();
});
</script> 