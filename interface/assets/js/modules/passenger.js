import { showToast, createElement } from '../utils/dom.js';
import { bookFlight } from '../utils/api.js';

// DOM Elements
const passengerForm = document.getElementById('passenger-form');
const submitButton = document.getElementById('submit-booking');
const insuranceCheckbox = document.getElementById('insurance');
const insuranceDetails = document.getElementById('insurance-details');
const bookingConfirmation = document.getElementById('booking-confirmation');

// State
let bookingInProgress = false;
let selectedFlights = [];

/**
 * Initialize the passenger module
 */
export const initPassenger = () => {
  // Set up event listeners
  setupEventListeners();
};

/**
 * Set up event listeners
 */
const setupEventListeners = () => {
  // Insurance checkbox change
  if (insuranceCheckbox && insuranceDetails) {
    insuranceCheckbox.addEventListener('change', (e) => {
      insuranceDetails.style.display = e.target.checked ? 'block' : 'none';
    });
  }
  
  // Form submission
  if (passengerForm) {
    passengerForm.addEventListener('submit', handleSubmit);
  }
  
  // Submit button click
  if (submitButton) {
    submitButton.addEventListener('click', handleSubmit);
  }
};

/**
 * Handle form submission
 * @param {Event} event - The form submission event
 */
const handleSubmit = async (event) => {
  event.preventDefault();
  
  // Prevent multiple submissions
  if (bookingInProgress) return;
  
  // Validate form
  if (!validateForm()) {
    return;
  }
  
  try {
    // Update UI for loading state
    bookingInProgress = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Processing...';
    }
    
    // Submit booking to server
    const bookingResult = await bookFlight(bookingData);
    
    // Show success message and confirmation
    showBookingConfirmation(bookingResult);
    
    // Reset form
    passengerForm.reset();
    
    // Scroll to confirmation
    if (bookingConfirmation) {
      bookingConfirmation.scrollIntoView({ behavior: 'smooth' });
    }
    
  } catch (error) {
    console.error('Booking failed:', error);
    showToast(error.message || 'Failed to complete booking. Please try again.', 'error');
  } finally {
    bookingInProgress = false;
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = 'Complete Booking';
    }
  }
};

/**
 * Show booking confirmation
 * @param {Object} booking - Booking confirmation data
 */
const showBookingConfirmation = (booking) => {
  if (!bookingConfirmation) return;
  
  // Format booking date
  const bookingDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  
  // Create confirmation HTML
  bookingConfirmation.innerHTML = `
    <div class="card border-success">
      <div class="card-header bg-success text-white">
        <h4 class="mb-0">
          <i class="fas fa-check-circle me-2"></i>
          Booking Confirmed!
        </h4>
      </div>
      <div class="card-body">
        <div class="alert alert-success">
          <h5>Thank you for booking with NodeAir!</h5>
          <p class="mb-0">Your booking reference is: <strong>${booking.bookingReference || 'N/A'}</strong></p>
        </div>
        
        <div class="row">
          <div class="col-md-6">
            <h5>Booking Details</h5>
            <ul class="list-unstyled">
              <li><strong>Booking Reference:</strong> ${booking.bookingReference || 'N/A'}</li>
              <li><strong>Booking Date:</strong> ${bookingDate}</li>
              <li><strong>Status:</strong> <span class="badge bg-success">Confirmed</span></li>
            </ul>
            
            <h5 class="mt-4">Passenger Information</h5>
            <ul class="list-unstyled">
              <li><strong>Name:</strong> ${booking.name || 'N/A'}</li>
              <li><strong>Email:</strong> ${booking.email || 'N/A'}</li>
              <li><strong>Phone:</strong> ${booking.phone || 'N/A'}</li>
              ${booking.passport ? `<li><strong>Passport:</strong> ${booking.passport}</li>` : ''}
            </ul>
          </div>
          
          <div class="col-md-6">
            <h5>Flight Details</h5>
            ${selectedFlights.map(flight => `
              <div class="flight-summary mb-3 p-3 border rounded">
                <div class="d-flex justify-content-between">
                  <div>
                    <strong>${flight.source} to ${flight.destination}</strong><br>
                    <small class="text-muted">${formatDate(flight.departureDate)}</small>
                  </div>
                  <div class="text-end">
                    <div class="h5 mb-0">$${flight.price?.toFixed(2) || '0.00'}</div>
                  </div>
                </div>
                <div class="mt-2 small">
                  ${formatTime(flight.departureTime)} - ${formatTime(flight.arrivalTime)}
                  <span class="mx-2">•</span>
                  ${formatDuration(flight.departureTime, flight.arrivalTime)}
                </div>
              </div>
            `).join('')}
            
            <div class="text-end mt-3">
              <button id="print-ticket" class="btn btn-outline-primary me-2">
                <i class="fas fa-print me-2"></i>Print Ticket
              </button>
              <button id="new-booking" class="btn btn-primary">
                <i class="fas fa-plus me-2"></i>New Booking
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  
  // Add event listeners for confirmation actions
  const printButton = document.getElementById('print-ticket');
  const newBookingButton = document.getElementById('new-booking');
  
  if (printButton) {
    printButton.addEventListener('click', () => window.print());
  }
  
  if (newBookingButton) {
    newBookingButton.addEventListener('click', () => {
      // Reset the form and scroll to top
      if (passengerForm) passengerForm.reset();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
      // Hide confirmation after a short delay
      setTimeout(() => {
        bookingConfirmation.innerHTML = '';
      }, 300);
    });
  }
};

// Helper functions for date/time formatting
const formatDate = (dateString) => {
  if (!dateString) return '';
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
};

const formatTime = (timeString) => {
  if (!timeString) return '';
  const [hours, minutes] = timeString.split(':');
  const date = new Date();
  date.setHours(parseInt(hours, 10), parseInt(minutes, 10));
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

const formatDuration = (departureTime, arrivalTime) => {
  if (!departureTime || !arrivalTime) return 'N/A';
  
  try {
    const [depHours, depMins] = departureTime.split(':').map(Number);
    const [arrHours, arrMins] = arrivalTime.split(':').map(Number);
    
    let hours = arrHours - depHours;
    let mins = arrMins - depMins;
    
    // Handle minute overflow
    if (mins < 0) {
      hours--;
      mins += 60;
    }
    
    // Handle overnight flights
    if (hours < 0) {
      hours += 24;
    }
    
    return `${hours}h ${mins.toString().padStart(2, '0')}m`;
  } catch (error) {
    console.error('Error formatting duration:', error);
    return 'N/A';
  }
};

/**
 * Validate the passenger form
 * @returns {boolean} - Whether the form is valid
 */
const validateForm = () => {
  if (!passengerForm) return false;
  
  let isValid = true;
  const form = passengerForm;
  
  // Reset previous validations
  form.querySelectorAll('.is-invalid').forEach(el => {
    el.classList.remove('is-invalid');
    const feedback = el.nextElementSibling;
    if (feedback && feedback.classList.contains('invalid-feedback')) {
      feedback.remove();
    }
  });
  
  // Validate required fields
  const requiredFields = [
    'name', 'email', 'phone', 'passport'
  ];
  
  requiredFields.forEach(fieldName => {
    const field = form.querySelector(`[name="${fieldName}"]`);
    if (field && !field.value.trim()) {
      markFieldAsInvalid(field, 'This field is required');
      isValid = false;
    }
  });
  
  // Validate email format
  const emailField = form.querySelector('[name="email"]');
  if (emailField && emailField.value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailField.value)) {
      markFieldAsInvalid(emailField, 'Please enter a valid email address');
      isValid = false;
    }
  }
  
  // Validate phone number format (basic validation)
  const phoneField = form.querySelector('[name="phone"]');
  if (phoneField && phoneField.value) {
    const phoneRegex = /^[0-9+\-\s()]{10,}$/;
    if (!phoneRegex.test(phoneField.value)) {
      markFieldAsInvalid(phoneField, 'Please enter a valid phone number');
      isValid = false;
    }
  }
  
  // Validate passport number (basic validation)
  const passportField = form.querySelector('[name="passport"]');
  if (passportField && passportField.value) {
    const passportRegex = /^[A-Z0-9<]{6,20}$/i;
    if (!passportRegex.test(passportField.value)) {
      markFieldAsInvalid(passportField, 'Please enter a valid passport number');
      isValid = false;
    }
  }
  
  // Validate insurance details if insurance is selected
  if (insuranceCheckbox && insuranceCheckbox.checked) {
    const providerField = form.querySelector('[name="insurance-provider"]');
    const policyField = form.querySelector('[name="insurance-policy"]');
    
    if (providerField && !providerField.value.trim()) {
      markFieldAsInvalid(providerField, 'Please enter insurance provider');
      isValid = false;
    }
    
    if (policyField && !policyField.value.trim()) {
      markFieldAsInvalid(policyField, 'Please enter policy number');
      isValid = false;
    }
  }
  
  return isValid;
};

/**
 * Mark a form field as invalid
 * @param {HTMLElement} field - The form field element
 * @param {string} message - The validation error message
 */
const markFieldAsInvalid = (field, message) => {
  if (!field) return;
  
  // Add error class
  field.classList.add('is-invalid');
  
  // Add or update error message
  let errorElement = field.nextElementSibling;
  if (!errorElement || !errorElement.classList.contains('invalid-feedback')) {
    errorElement = document.createElement('div');
    errorElement.className = 'invalid-feedback';
    field.parentNode.insertBefore(errorElement, field.nextSibling);
  }
  
  errorElement.textContent = message;
};

/**
 * Mark a form field as valid
 * @param {HTMLElement} field - The form field element
 */
const markFieldAsValid = (field) => {
  if (!field) return;
  
  // Remove error class
  field.classList.remove('error');
  
  // Remove error message if it exists
  const errorElement = field.nextElementSibling;
  if (errorElement && errorElement.classList.contains('error-message')) {
    errorElement.remove();
  }
};

/**
 * Submit booking to the server
 * @param {Object} data - The booking data
 * @returns {Promise} - A promise that resolves when the booking is submitted
 */
const submitBooking = async (data) => {
  // In a real app, you would make an API call here
  // For example:
  // const response = await fetch('/api/bookings', {
  //   method: 'POST',
  //   headers: {
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify(data),
  // });
  // 
  // if (!response.ok) {
  //   throw new Error('Failed to submit booking');
  // }
  // 
  // return response.json();
  
  // Simulate API call
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log('Booking submitted:', data);
      resolve({ success: true, bookingId: 'BK' + Math.random().toString(36).substr(2, 8).toUpperCase() });
    }, 1500);
  });
};

// Initialize passenger module when DOM is loaded
document.addEventListener('DOMContentLoaded', initPassenger);
