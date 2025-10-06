<template>
  <div class="space-y-6">
    <div v-for="hotel in hotels" :key="hotel.id" class="p-4 border rounded-lg shadow bg-white">
      <h2 class="text-xl font-bold mb-3 text-gray-900">{{ hotel.name }}</h2>
      <p v-if="hotel.address" class="text-sm text-gray-600 mb-3">{{ hotel.address }}</p>
      <div v-if="hotel.rooms && hotel.rooms.length > 0" class="space-y-3">
        <div v-for="room in hotel.rooms" :key="room.id" class="p-3 border rounded bg-gray-50 flex justify-between items-center">
          <div>
            <h3 class="font-semibold text-gray-800">{{ room.name }}</h3>
            <p class="text-sm text-gray-600">Capacity: {{ room.capacity }}</p>
            <p class="text-sm font-medium text-gray-900">Price: ${{ room.price_per_night }} / night</p>
          </div>
          <button 
            @click="selectRoom(room)" 
            class="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded text-sm"
          >
            Select Room
          </button>
        </div>
      </div>
      <div v-else class="text-gray-500 italic">
        No rooms available for this hotel.
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';

const props = defineProps({
  hotels: {
    type: Array,
    required: true
  }
});

const emit = defineEmits(['room-selected']);

const selectRoom = (room) => {
  emit('room-selected', room);
};
</script>

<style scoped>
/* Add any specific styles for the room list here */
</style>
