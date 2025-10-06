import { createRouter, createWebHistory } from 'vue-router';
import Home from '../views/Home.vue';
import Login from '../views/Login.vue';
import Register from '../views/Register.vue';
import Profile from '../views/Profile.vue';
import AdminBookings from '../views/AdminBookings.vue'; // Import Admin component
import { useAuthStore } from '../stores/auth'; // Import the auth store

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { guestOnly: true } // Add meta field
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { guestOnly: true } // Add meta field
  },
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: { requiresAuth: true } // Add meta field for protected routes
  },
  {
    path: '/admin/bookings', // Add admin route
    name: 'AdminBookings',
    component: AdminBookings,
    meta: { requiresAuth: true, requiresStaff: true } // Mark as requiring auth and staff status
  },
  // Add other routes here, e.g., for staff admin panel
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Navigation Guard
router.beforeEach((to, from, next) => { 
  // Get auth store instance inside the guard
  // This ensures Pinia is initialized before the store is accessed
  const authStore = useAuthStore(); 
  const isAuthenticated = authStore.isLoggedIn; 
  const isStaff = authStore.isStaff; // Get staff status

  const requiresAuth = to.matched.some(record => record.meta.requiresAuth);
  const requiresStaff = to.matched.some(record => record.meta.requiresStaff); // Check for requiresStaff meta
  const guestOnly = to.matched.some(record => record.meta.guestOnly); // Example: Add meta field for guest-only routes like Login/Register

  if (requiresAuth && !isAuthenticated) {
    // If route requires auth and user is not logged in, redirect to login
    console.log('Guard: Route requires auth, user not authenticated. Redirecting to Login.');
    next({ name: 'Login' });
  } else if (requiresStaff && !isStaff) { // Check if requires staff but user is not staff
    console.log('Guard: Route requires staff, user is not staff. Redirecting to Home.');
    next({ name: 'Home' }); // Redirect non-staff away from staff pages
  } else if (guestOnly && isAuthenticated) {
    // If route is guest-only (like Login/Register) and user IS logged in, redirect to Profile
    console.log('Guard: Route is guest-only, user is authenticated. Redirecting to Profile.');
    next({ name: 'Profile' }); // Or redirect to Home: next({ name: 'Home' })
  } else {
    // Otherwise, allow navigation
    console.log(`Guard: Allowing navigation to ${to.name}`);
    next(); 
  }
});

export default router; 