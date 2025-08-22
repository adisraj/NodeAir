// Main JavaScript Entry Point

// Import modules
import { initBooking, selectedFlights } from './modules/booking.js';
import { initPassenger } from './modules/passenger.js';

// Global state
const appState = {
  selectedFlights: [],
  passengerData: null,
  bookingReference: null
};

// Initialize modules when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  try {
    // Initialize booking module if on booking page
    if (document.getElementById('searchForm')) {
      initBooking();
      
      // Store selected flights in session storage when they change
      const updateSelectedFlights = (flights) => {
        if (Array.isArray(flights)) {
          appState.selectedFlights = [...flights];
          sessionStorage.setItem('selectedFlights', JSON.stringify(flights));
        }
      };
      
      // Expose update function to window for debugging
      window.updateSelectedFlights = updateSelectedFlights;
    }
    
    // Initialize passenger module if on passenger details page
    if (document.getElementById('passenger-form')) {
      // Get selected flights from session storage
      try {
        const storedFlights = sessionStorage.getItem('selectedFlights');
        if (storedFlights) {
          appState.selectedFlights = JSON.parse(storedFlights);
        }
      } catch (e) {
        console.error('Error loading selected flights:', e);
      }
      
      initPassenger();
    }
    
    // Handle back button to prevent form resubmission
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) {
        window.location.reload();
      }
    });
    
    console.log('Application initialized');
  } catch (error) {
    console.error('Error initializing application:', error);
    showToast('An error occurred while initializing the application. Please refresh the page.', 'error');
  }
});

// Global error handler
window.addEventListener('error', (event) => {
  console.error('Unhandled error:', event.error);
  showToast('An unexpected error occurred. Please try again.', 'error');  
  return false;
});

// Global function to show toast notifications
window.showToast = (message, type = 'info') => {
  const toastContainer = document.getElementById('toast-container') || createToastContainer();
  const toast = document.createElement('div');
  
  toast.className = `toast show bg-${type} text-white`;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'assertive');
  toast.setAttribute('aria-atomic', 'true');
  
  toast.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">
        ${message}
      </div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  `;
  
  toastContainer.appendChild(toast);
  
  // Auto-remove toast after delay
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 5000);
};

// Create toast container if it doesn't exist
function createToastContainer() {
  const container = document.createElement('div');
  container.id = 'toast-container';
  container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
  container.style.zIndex = '1100';
  document.body.appendChild(container);
  return container;
}

// Make app state available globally for debugging
window.appState = appState;
