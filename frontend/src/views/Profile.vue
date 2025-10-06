<template>
  <div class="max-w-2xl mx-auto mt-10 p-6 bg-white rounded shadow-md">
    <h1 class="text-2xl font-bold mb-6 text-center">My Profile</h1>

    <div v-if="authStore.isLoading && !user" class="text-center">
      <p>Loading profile...</p>
    </div>
    
    <div v-else-if="user" class="space-y-4 mb-8 pb-6 border-b">
      <div v-if="!isEditing">
        <p><strong>Username:</strong> {{ user.username }}</p>
        <p><strong>Email:</strong> {{ user.email }}</p>
        <p><strong>First Name:</strong> {{ user.first_name || 'Not set' }}</p>
        <p><strong>Last Name:</strong> {{ user.last_name || 'Not set' }}</p>
        <button 
          @click="startEditing" 
          class="mt-4 inline-flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Edit Profile
        </button>
      </div>

      <!-- Edit Form (shown when isEditing is true) -->
      <form v-else @submit.prevent="saveProfile">
        <h2 class="text-xl font-semibold mb-4">Edit Profile</h2>
        <div class="mb-4">
          <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
          <input type="email" id="email" v-model="profileData.email" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
        </div>
        <div class="mb-4">
          <label for="first_name" class="block text-sm font-medium text-gray-700">First Name</label>
          <input type="text" id="first_name" v-model="profileData.first_name" class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
        </div>
        <div class="mb-4">
          <label for="last_name" class="block text-sm font-medium text-gray-700">Last Name</label>
          <input type="text" id="last_name" v-model="profileData.last_name" class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
        </div>
        <!-- Add password change fields separately if needed -->
        <div class="flex space-x-4 mt-4">
          <button 
            type="submit" 
            :disabled="authStore.isLoading" 
            class="inline-flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
          >
            {{ authStore.isLoading ? 'Saving...' : 'Save Changes' }}
          </button>
          <button 
            type="button" 
            @click="cancelEditing" 
            class="inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Cancel
          </button>
        </div>
      </form>

    </div>
    <div v-else class="mb-8 pb-6 border-b">
      <p>Please log in to view your profile.</p>
       <router-link :to="{ name: 'Login' }" class="text-indigo-600 hover:text-indigo-500">
          Go to Login
       </router-link>
    </div>

    <!-- Change Password Section -->
    <div v-if="user" class="mb-8 pb-6 border-b">
        <h2 class="text-xl font-semibold mb-4">Change Password</h2>
        <form @submit.prevent="handleChangePassword">
            <div class="mb-4">
                <label for="old_password" class="block text-sm font-medium text-gray-700">Old Password</label>
                <input type="password" id="old_password" v-model="passwordData.old_password" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
            <div class="mb-4">
                <label for="new_password" class="block text-sm font-medium text-gray-700">New Password</label>
                <input type="password" id="new_password" v-model="passwordData.new_password" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
            <div class="mb-6">
                <label for="new_password_confirm" class="block text-sm font-medium text-gray-700">Confirm New Password</label>
                <input type="password" id="new_password_confirm" v-model="passwordData.new_password_confirm" required class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                <p v-if="newPasswordMismatch" class="text-red-600 text-sm mt-1">New passwords do not match.</p>
            </div>
             <div v-if="passwordChangeError" class="mb-4 text-red-600 text-sm">
                <p v-for="(error, key) in passwordChangeError" :key="key">
                    {{ key }}: {{ Array.isArray(error) ? error.join(', ') : error }}
                </p>
            </div>
            <button 
                type="submit" 
                :disabled="passwordChangeLoading || newPasswordMismatch" 
                class="inline-flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50"
            >
                {{ passwordChangeLoading ? 'Changing...' : 'Change Password' }}
            </button>
        </form>
    </div>

    <!-- Bookings Section -->
    <div class="mt-8">
      <h2 class="text-xl font-semibold mb-4">My Bookings</h2>
      <div v-if="bookingsLoading" class="text-center">
        <p>Loading bookings...</p>
      </div>
      <div v-else-if="bookingsError" class="text-red-500">
        <p>Error loading bookings: {{ bookingsError }}</p>
      </div>
      <div v-else-if="bookings.length === 0" class="text-gray-500">
        <p>You have no bookings yet.</p>
      </div>
      <div v-else class="space-y-4">
        <div v-for="booking in bookings" :key="booking.id" class="p-4 border rounded shadow-sm">
          <h3 class="font-semibold">Booking #{{ booking.id }} - {{ booking.room?.hotel_name || 'Hotel' }}</h3>
          <p><strong>Room:</strong> {{ booking.room?.name || 'N/A' }}</p>
          <p><strong>Check-in:</strong> {{ formatDate(booking.check_in) }}</p>
          <p><strong>Check-out:</strong> {{ formatDate(booking.check_out) }}</p>
          <p><strong>Status:</strong> <span :class="statusClass(booking.status)">{{ booking.status }}</span></p>
          <p><strong>Total Price:</strong> ${{ booking.total_price }}</p>
          <p class="text-sm text-gray-500">Booked on: {{ formatDateTime(booking.created_at) }}</p>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, reactive, watch, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useToast } from 'vue-toastification';
import apiClient from '../api/axiosConfig'; // Import the configured client
import { formatDate, formatDateTime, statusClass } from '../utils/formatters'; // Import formatters

const authStore = useAuthStore();
const toast = useToast();

const user = computed(() => authStore.currentUser);
const isEditing = ref(false);

// Use reactive for form data
const profileData = reactive({
  email: '',
  first_name: '',
  last_name: ''
});

// Initialize form data when user data is available or changes
watch(user, (newUser) => {
  if (newUser) {
    profileData.email = newUser.email || '';
    profileData.first_name = newUser.first_name || '';
    profileData.last_name = newUser.last_name || '';
  }
}, { immediate: true }); // immediate: true runs the watcher once on component load

const startEditing = () => {
  // Reset form data to current user state before editing
  if (user.value) {
      profileData.email = user.value.email || '';
      profileData.first_name = user.value.first_name || '';
      profileData.last_name = user.value.last_name || '';
  }
  isEditing.value = true;
};

const cancelEditing = () => {
  isEditing.value = false;
  // No need to reset data here, as startEditing does it
};

const saveProfile = async () => {
  // We need an updateProfile action in the store
  // await authStore.updateProfile(profileData);
  console.log('Saving profile data:', profileData);
  // Placeholder implementation:
  toast.info("Profile update functionality not yet fully implemented."); 
  // For now, just exit editing mode
  // isEditing.value = false; 

  // Actual implementation will call store action:
  await authStore.updateProfile(profileData); 
  if (!authStore.getAuthError) {
      toast.success("Profile updated successfully!");
      isEditing.value = false; // Exit editing mode on success
  } else {
      toast.error(authStore.getAuthError?.detail || "Failed to update profile.");
  }
};

// Bookings state
const bookings = ref([]);
const bookingsLoading = ref(false);
const bookingsError = ref(null);

// Fetch user bookings implementation
const fetchBookings = async () => {
  if (!authStore.isLoggedIn) return;
  bookingsLoading.value = true;
  bookingsError.value = null;
  try {
    const response = await apiClient.get('/bookings/my/');
    bookings.value = response.data;
  } catch (error) {
    console.error("Failed to fetch bookings:", error.response?.data || error.message);
    bookingsError.value = error.response?.data?.detail || "Could not load booking information.";
    // Toast notification for booking fetch error?
    // toast.error("Could not load your bookings.");
  } finally {
    bookingsLoading.value = false;
  }
};

// Password Change State
const passwordData = reactive({
  old_password: '',
  new_password: '',
  new_password_confirm: ''
});
const passwordChangeLoading = ref(false);
const passwordChangeError = ref(null);

const newPasswordMismatch = computed(() => {
  return passwordData.new_password && passwordData.new_password_confirm && passwordData.new_password !== passwordData.new_password_confirm;
});

// Handle Password Change Submission
const handleChangePassword = async () => {
  if (newPasswordMismatch.value) {
    toast.error("New passwords do not match.");
    return;
  }
  passwordChangeLoading.value = true;
  passwordChangeError.value = null;
  
  try {
    // We need a changePassword action in the store
    await authStore.changePassword(passwordData);
    toast.success("Password changed successfully!");
    // Clear form after success
    passwordData.old_password = '';
    passwordData.new_password = '';
    passwordData.new_password_confirm = '';
  } catch (error) {
     console.error("Password change failed:", error);
     // Error object might already be set in the store by the action
     // If the action doesn't set a specific error state for password change, set it here
     passwordChangeError.value = authStore.getAuthError || error.response?.data || { detail: "Failed to change password." };
     toast.error(passwordChangeError.value?.detail || "Failed to change password.");
  } finally {
    passwordChangeLoading.value = false;
  }
};

// Fetch bookings when component mounts (if user is logged in)
onMounted(() => {
  if (authStore.isLoggedIn) {
    fetchBookings();
  } else {
    // If user data might load slightly after mount, watch for login status
    watch(() => authStore.isLoggedIn, (loggedIn) => {
        if (loggedIn) {
            fetchBookings();
        }
    });
  }
});
</script> 