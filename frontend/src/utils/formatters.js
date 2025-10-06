// frontend/src/utils/formatters.js

// Helper function to format date
export const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    try {
        return new Date(dateString).toLocaleDateString(undefined, options);
    } catch (e) {
        console.error("Error formatting date:", e);
        return 'Invalid Date';
    }
};

// Helper function to format datetime
export const formatDateTime = (dateTimeString) => {
    if (!dateTimeString) return 'N/A';
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    try {
         return new Date(dateTimeString).toLocaleString(undefined, options);
    } catch (e) {
        console.error("Error formatting datetime:", e);
        return 'Invalid DateTime';
    }
};

// Helper function for status styling
export const statusClass = (status) => {
    switch (status?.toUpperCase()) { // Add null check and uppercase for safety
        case 'CONFIRMED': return 'text-green-600 font-semibold';
        case 'PENDING': return 'text-yellow-600 font-semibold';
        case 'CANCELLED': return 'text-red-600 font-semibold';
        default: return 'text-gray-600';
    }
}; 