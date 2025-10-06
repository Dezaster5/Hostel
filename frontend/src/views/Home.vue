<template>
  <div>
    <h1 class="text-2xl font-bold mb-4">Welcome to HotelApp - Book a Room!</h1>
    
    <div v-if="isLoadingHotels" class="text-center">
        <p>Loading available rooms...</p>
    </div>
    <div v-else-if="hotelError" class="text-red-500">
        <p>Error loading room list: {{ hotelError }}</p>
    </div>
    
    <div v-else-if="!selectedRoom">
      <!-- Display Room List if no room is selected -->
      <RoomList :hotels="hotels" @room-selected="handleRoomSelected" />
      <div v-if="hotels.length === 0 && !isLoadingHotels" class="text-gray-500 mt-4">
          No hotels or rooms available at the moment.
      </div>
    </div>
    
    <div v-else>
      <!-- Display Booking Form when a room is selected -->
        <h2 class="text-xl font-semibold mb-2">Book Room: {{ selectedRoom.name }} ({{ selectedRoom.hotel_name }})</h2>
      <BookingForm :room="selectedRoom" @booking-cancelled="cancelBookingSelection" />
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import apiClient from '../api/axiosConfig';
import RoomList from '../components/RoomList.vue'; // Import RoomList
import BookingForm from '../components/BookingForm.vue'; // Import BookingForm

const hotels = ref([]);
const isLoadingHotels = ref(false);
const hotelError = ref(null);
const selectedRoom = ref(null); // To store the room selected for booking

// Fetch Hotels and their Rooms
const fetchHotels = async () => {
  isLoadingHotels.value = true;
  hotelError.value = null;
  console.log('Attempting to fetch hotels...'); // Log start
  try {
    const response = await apiClient.get('/hotels/'); // Use apiClient
    console.log('API Response Status:', response.status); // Log status
    console.log('API Response Data:', JSON.stringify(response.data, null, 2)); // Log received data
    
    // Check if data is an array before assigning
    if (Array.isArray(response.data)) {
        hotels.value = response.data;
        console.log('Hotels state updated.');
    } else {
        console.error('API did not return an array for hotels:', response.data);
        hotelError.value = "Received invalid data format from server.";
    }

  } catch (error) {
    console.error("Error caught during fetchHotels:", error); // Log the full error
    console.error("Error Response Data:", error.response?.data); // Log error response data if available
    hotelError.value = error.response?.data?.detail || "Could not load hotel information (catch block).";
  } finally {
    isLoadingHotels.value = false;
    console.log('Finished fetching hotels.'); // Log end
  }
};

// Handle room selection from RoomList component
const handleRoomSelected = (room) => {
  console.log('Room selected:', room);
  selectedRoom.value = room;
};

// Handle cancellation from BookingForm component
const cancelBookingSelection = () => {
  selectedRoom.value = null;
};

onMounted(() => {
  fetchHotels();
});
</script>
