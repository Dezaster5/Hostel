<template>
  <div class="max-w-lg p-6 border rounded shadow-lg bg-white">
    <!-- Removed title from here, as it's shown in Home.vue -->
    <!-- <p class="mb-4 text-gray-700">Hotel: {{ room.hotel_name }}</p> -->
    
    <!-- Authentication Check -->
    <div v-if="!authStore.isLoggedIn" class="text-center p-4 bg-yellow-100 border border-yellow-300 rounded">
      <p class="font-semibold">Please log in to book a room.</p>
      <router-link :to="{ name: 'Login', query: { redirect: $route.fullPath } }" class="text-indigo-600 hover:text-indigo-700 font-medium">
        Login Now
      </router-link>
       <p class="mt-2 text-sm">
          or <button @click="$emit('booking-cancelled')" class="text-gray-600 hover:underline">Cancel</button>
       </p>
    </div>

    <!-- Booking Form (shown only if logged in) -->
    <form v-else @submit.prevent="submitBooking">
      <div class="mb-4">
          <p>Booking as: <span class="font-medium">{{ authStore.currentUser?.username }} ({{ authStore.currentUser?.email }})</span></p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label for="check_in" class="block text-sm font-medium text-gray-700 mb-1">Check-in Date:</label>
          <input type="date" id="check_in" v-model="check_in" required class="w-full border px-3 py-2 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" :min="todayDate" />
        </div>
        <div>
          <label for="check_out" class="block text-sm font-medium text-gray-700 mb-1">Check-out Date:</label>
          <input type="date" id="check_out" v-model="check_out" required class="w-full border px-3 py-2 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" :min="minCheckoutDate" />
        </div>
      </div>
      
      <div v-if="totalPrice > 0" class="mb-4 text-lg font-semibold">
          Total Price: ${{ totalPrice.toFixed(2) }} ({{ numberOfNights }} night{{ numberOfNights > 1 ? 's' : '' }})
      </div>

      <div v-if="error" class="text-red-600 mb-3 p-3 bg-red-100 border border-red-300 rounded">
          <p class="font-semibold">Booking Error:</p>
          <p>{{ error }}</p>
      </div>
      
      <div class="flex items-center justify-between mt-6">
        <button type="button" @click="$emit('booking-cancelled')" class="text-gray-600 hover:underline px-4 py-2">← Back to Rooms</button>
        <button 
            type="submit" 
            :disabled="isLoading || !check_in || !check_out || numberOfNights < 1"
            class="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ isLoading ? 'Processing...' : 'Proceed to Payment' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, defineProps, defineEmits, computed, watch } from 'vue';
import { useAuthStore } from '../stores/auth';
import apiClient from '../api/axiosConfig';
import { loadStripe } from '@stripe/stripe-js';
import { useToast } from 'vue-toastification';

const props = defineProps({
  room: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['booking-cancelled']);

const authStore = useAuthStore();
const toast = useToast();

const check_in = ref('');
const check_out = ref('');
const error = ref(null);
const isLoading = ref(false);

// Calculate today's date for min attribute on date inputs
const today = new Date();
today.setHours(0, 0, 0, 0); // Normalize to start of day
const todayDate = computed(() => today.toISOString().split('T')[0]);

const minCheckoutDate = computed(() => {
    if (!check_in.value) return todayDate.value;
    const checkInDate = new Date(check_in.value + 'T00:00:00'); // Ensure date is parsed correctly
    checkInDate.setDate(checkInDate.getDate() + 1); // Minimum checkout is the next day
    return checkInDate.toISOString().split('T')[0];
});

// Automatically update check_out if it becomes earlier than check_in
watch(check_in, (newCheckIn) => {
    if (newCheckIn && check_out.value && new Date(check_out.value + 'T00:00:00') <= new Date(newCheckIn + 'T00:00:00')) {
        check_out.value = minCheckoutDate.value; 
    }
});

// Calculate number of nights and total price
const numberOfNights = computed(() => {
    if (!check_in.value || !check_out.value) return 0;
    const start = new Date(check_in.value + 'T00:00:00');
    const end = new Date(check_out.value + 'T00:00:00');
    if (end <= start) return 0;
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    return diffDays;
});

const totalPrice = computed(() => {
    if (numberOfNights.value < 1) return 0;
    return numberOfNights.value * parseFloat(props.room.price_per_night);
});


// Load Stripe instance
let stripePromise = null; 
// Load key from environment variable (must be prefixed with VITE_)
const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY; 

if (STRIPE_PUBLISHABLE_KEY) {
    stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);
} else {
    console.error("Stripe Publishable Key is not set!");
    toast.error("Payment system is not configured correctly.");
}


const submitBooking = async () => {
  if (!authStore.isLoggedIn) {
    toast.error("Please log in to make a booking.");
    return;
  }
  if (numberOfNights.value < 1) {
      toast.error("Check-out date must be after check-in date.");
      error.value = "Check-out date must be after check-in date.";
      return;
  }
  
  if (!stripePromise) {
      toast.error("Payment system is unavailable.");
      error.value = "Payment system is unavailable.";
      return;
  }

  error.value = null;
  isLoading.value = true;

  const payload = {
    room_id: props.room.id,
    check_in: check_in.value,
    check_out: check_out.value
  };

  try {
    const response = await apiClient.post('/bookings/create/', payload);
    const sessionId = response.data.sessionId;
    
    // Redirect to Stripe Checkout
    const stripe = await stripePromise;
    const { error: stripeError } = await stripe.redirectToCheckout({ sessionId: sessionId });

    if (stripeError) {
        console.error("Stripe redirection error:", stripeError);
        toast.error(stripeError.message || 'Failed to redirect to payment.');
        error.value = stripeError.message || 'Failed to redirect to payment.';
    }
    // If redirectToCheckout is successful, the user is navigated away, 
    // so no further action needed here.

  } catch (err) {
    console.error("Booking API error:", err);
    const apiError = err.response?.data?.error || err.response?.data?.detail || 'Error creating booking.';
    toast.error(apiError);
    error.value = apiError;
  } finally {
    isLoading.value = false;
  }
};
</script>
