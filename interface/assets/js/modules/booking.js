import { fetchSources, searchFlights, bookFlight } from '../utils/api.js';
import { populateDropdown, showToast, createElement } from '../utils/dom.js';

// DOM Elements
const searchForm = document.getElementById('searchForm');
const searchButton = document.getElementById('searchButton');
const nextButton = document.getElementById('next-btn');
const flightResults = document.getElementById('searchResults');
const passengerSection = document.getElementById('passenger-details-section');
const passengerDetails = document.getElementById('passengerDetails');
const bookingSummary = document.getElementById('bookingSummary');

// State
export let selectedFlights = [];
export let currentSearchCriteria = null;

/**
 * Initialize the booking module
 * @returns {void}
 */
export function initBooking() {
  if (!searchForm) return;
  
  try {
    // Initialize date picker with min date as today
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const todayStr = today.toISOString().split('T')[0];
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    const departureDateInput = document.getElementById('departure-date');
    const returnDateInput = document.getElementById('return-date');
    
    if (departureDateInput) {
      departureDateInput.min = todayStr;
      departureDateInput.value = todayStr;
    }
    
    if (returnDateInput) {
      returnDateInput.min = tomorrowStr;
      returnDateInput.value = tomorrowStr;
    }
    
    // Initialize event listeners
    setupEventListeners();
    
    // Load sources/destinations
    loadSources().catch(error => {
      console.error('Error initializing booking:', error);
      showToast('Failed to load flight sources. Please refresh the page.', 'error');
    });
    
    // Add event listener for search button
    if (searchButton) {
      searchButton.addEventListener('click', handleSearch);
    }
    
    // Add event listener for next button
    if (nextButton) {
      nextButton.addEventListener('click', handleNext);
    }
    
  } catch (error) {
    console.error('Error initializing booking:', error);
    showToast('An error occurred while initializing the booking system.', 'error');
  }
};

/**
 * Load sources and destinations
 */
const loadSources = async () => {
  try {
    // Load sources and destinations
    const sources = await fetchSources();
    
    // Format sources for dropdown (convert string array to {value, text} objects)
    const formattedSources = sources.map(source => ({
      value: source,
      text: source
    }));
    
    // Populate source and destination dropdowns
    populateDropdown('sourceDropdown', formattedSources, 'Select Source');
    populateDropdown('destDropdown', formattedSources, 'Select Destination');
    
    // Set up event listeners
    setupEventListeners();
    
  } catch (error) {
    console.error('Error initializing booking:', error);
    showToast('Failed to load flight data. Please try again.', 'error');
  }
};

/**
 * Set up event listeners
 */
const setupEventListeners = () => {
  // Search form submission
  if (searchForm) {
    searchForm.addEventListener('submit', handleSearch);
  }
};

/**
 * Handle flight search
 * @param {Event} event - The form submission event
 */
const handleSearch = async (e) => {
  e.preventDefault();
  
  if (!searchForm) return;
  
  try {
    // Get form data
    const sourceSelect = document.getElementById('sourceDropdown');
    const destSelect = document.getElementById('destDropdown');
    const departureDateInput = document.getElementById('departure-date');
    const returnDateInput = document.getElementById('return-date');
    const passengers = document.getElementById('passengers');
    
    const searchCriteria = {
      source: sourceSelect ? sourceSelect.value : '',
      destination: destSelect ? destSelect.value : '',
      date: departureDateInput ? departureDateInput.value : '',
      returnDate: returnDateInput && returnDateInput.style.display !== 'none' ? returnDateInput.value : null,
      passengers: passengers ? parseInt(passengers.value, 10) : 1,
      tripType: returnDateInput && returnDateInput.style.display !== 'none' ? 'roundtrip' : 'oneway'
    };
    
    // Validate form
    if (!searchCriteria.source || !searchCriteria.destination || !searchCriteria.date) {
      showToast('Please fill in all required fields', 'error');
      return;
    }
    
    // Validate return date for round trips
    if (searchCriteria.tripType === 'roundtrip' && !searchCriteria.returnDate) {
      showToast('Please select a return date', 'error');
      return;
    }
    
    // Validate dates
    const departureDate = new Date(searchCriteria.date);
    const returnDate = searchCriteria.returnDate ? new Date(searchCriteria.returnDate) : null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (departureDate < today) {
      showToast('Departure date cannot be in the past', 'error');
      return;
    }
    
    // For round trips, validate return date
    if (searchCriteria.tripType === 'roundtrip') {
      if (!returnDate) {
        showToast('Please select a return date', 'error');
        return;
      }
      
      // Reset time for accurate date comparison
      const depDate = new Date(departureDate);
      const retDate = new Date(returnDate);
      depDate.setHours(0, 0, 0, 0);
      retDate.setHours(0, 0, 0, 0);
      
      if (retDate < depDate) {
        showToast('Return date cannot be before departure date', 'error');
        return;
      }
    }
    
    // Show loading state
    let originalButtonText = '';
    if (searchButton) {
      originalButtonText = searchButton.innerHTML;
      searchButton.disabled = true;
      searchButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Searching...';
    }
    
    try {
      // Search for flights
      const flights = await searchFlights({
        source: searchCriteria.source,
        destination: searchCriteria.destination,
        date: searchCriteria.date
      });
      
      if (!flights || flights.length === 0) {
        showToast('No flights found for the selected criteria. Please try different dates or routes.', 'info');
        return;
      }
      
      // Display results
      displayFlights(flights);
      
      // If round trip, also search for return flights if return date is different
      if (searchCriteria.tripType === 'roundtrip' && searchCriteria.returnDate && searchCriteria.returnDate !== searchCriteria.date) {
        const returnFlights = await searchFlights({
          source: searchCriteria.destination, // Swap source and destination for return
          destination: searchCriteria.source,
          date: searchCriteria.returnDate
        });
        
        if (returnFlights && returnFlights.length > 0) {
          displayFlights(returnFlights, true);
        }
      }
      
      // Scroll to results
      if (flightResults) {
        flightResults.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (error) {
      console.error('Error searching flights:', error);
      showToast('Failed to search for flights. Please try again.', 'error');
    } finally {
      // Reset button state
      if (searchButton) {
        searchButton.disabled = false;
        searchButton.innerHTML = originalButtonText;
      }
    }
    
    // Display results
    displayFlights(flights);
    
    // Scroll to results
    if (flightResults) {
      flightResults.scrollIntoView({ behavior: 'smooth' });
    }
    
  } catch (error) {
    console.error('Error searching flights:', error);
    showToast(error.message || 'Failed to search for flights. Please try again.', 'error');
  } finally {
    // Reset button state
    const searchButton = searchForm?.querySelector('button[type="submit"]');
    if (searchButton) {
      searchButton.disabled = false;
      searchButton.textContent = 'Search Flights';
    }
  }
};

/**
 * Create a flight card element
 * @param {Object} flight - Flight data
 * @returns {HTMLElement} - Flight card element
 */
const createFlightElement = (flight) => {
  const flightElement = document.createElement('div');
  flightElement.className = 'flight-card';
  flightElement.setAttribute('data-flight-id', flight.id || flight._id);
  
  const departureTime = formatTime(flight.departureTime);
  const arrivalTime = formatTime(flight.arrivalTime);
  const duration = formatDuration(flight.departureTime, flight.arrivalTime);
  const price = formatPrice(flight.price);
  
  flightElement.innerHTML = `
    <div class="flight-header">
      <div class="airline">${flight.airline || 'NodeAir'}</div>
      <div class="flight-number">${flight.flightNumber || 'NA' + Math.floor(1000 + Math.random() * 9000)}</div>
      <div class="selected-indicator">
        <i class="fas fa-check-circle"></i>
      </div>
    </div>
    <div class="flight-details">
      <div class="time">
        <div class="departure">
          <span class="time">${departureTime}</span>
          <span class="airport">${flight.source}</span>
        </div>
        <div class="duration">${duration}</div>
        <div class="arrival">
          <span class="time">${arrivalTime}</span>
          <span class="airport">${flight.destination}</span>
        </div>
      </div>
      <div class="price">
        <div class="amount">${price}</div>
        <div class="select-text">Select</div>
      </div>
    </div>
  `;
  
  // Make the whole card clickable
  flightElement.addEventListener('click', () => {
    selectFlight(flight);
  });
  
  return flightElement;
};

/**
 * Display flight results
 * @param {Array} flights - Array of flight objects
 * @param {boolean} isReturn - Whether these are return flights
 */
const displayFlights = (flights, isReturn = false) => {
  const container = document.getElementById('flights-container');
  const resultsContainer = document.getElementById('searchResults');
  
  if (!container || !resultsContainer) return;
  
  // Only clear previous results if these are not return flights
  if (!isReturn) {
    container.innerHTML = '';
  }
  
  if (!flights || flights.length === 0) {
    if (!isReturn) {
      container.innerHTML = `
        <div class="no-flights">
          <i class="fas fa-plane-slash"></i>
          <h3>No flights found</h3>
          <p>We couldn't find any flights matching your criteria. Try adjusting your search.</p>
        </div>`;
    }
    return;
  }
  
  // Create section header for return flights
  if (isReturn) {
    const returnHeader = document.createElement('h3');
    returnHeader.className = 'return-flights-header';
    returnHeader.textContent = 'Return Flights';
    container.appendChild(returnHeader);
  }
  
  // Update results count
  const resultsTitle = document.getElementById('results-title');
  if (resultsTitle && !isReturn) {  // Only update count for initial search
    resultsTitle.textContent = `Found ${flights.length} ${flights.length === 1 ? 'flight' : 'flights'}`;
  }
  
  // Create and append flight cards
  flights.forEach(flight => {
    if (flight) {
      const flightElement = createFlightElement(flight);
      if (flightElement) {
        if (isReturn) {
          flightElement.classList.add('return-flight');
        }
        container.appendChild(flightElement);
      }
    }
  });
  
  // Show results section if it was hidden
  resultsContainer.style.display = 'block';
  
  // Scroll to results
  resultsContainer.scrollIntoView({ behavior: 'smooth' });
};

/**
 * Format time to HH:MM AM/PM
 */
const formatTime = (timeString) => {
  if (!timeString) return '';
  const [hours, minutes] = timeString.split(':');
  const date = new Date();
  date.setHours(parseInt(hours, 10), parseInt(minutes, 10));
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

/**
 * Format duration between two times
 * @param {string} departureTime - Departure time in HH:MM format
 * @param {string} arrivalTime - Arrival time in HH:MM format
 * @returns {string} - Formatted duration (e.g., "2h 30m")
 */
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
 * Format price
 * @param {number} price - Price in INR
 * @returns {string} - Formatted price (e.g., "₹1,234.00")
 */
const formatPrice = (price) => {
  if (isNaN(price) || price === null || price === undefined) return '₹0.00';
  
  // Format as Indian Rupee with 2 decimal places and thousands separators
  return `₹${parseFloat(price).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
};

/**
 * Compare two time strings in HH:MM format
 * @param {string} time1 - First time in HH:MM format
 * @param {string} time2 - Second time in HH:MM format
 * @returns {number} 1 if time1 > time2, -1 if time1 < time2, 0 if equal
 */
const compareTimes = (time1, time2) => {
  const [h1, m1] = time1.split(':').map(Number);
  const [h2, m2] = time2.split(':').map(Number);
  
  if (h1 > h2) return 1;
  if (h1 < h2) return -1;
  if (m1 > m2) return 1;
  if (m1 < m2) return -1;
  return 0;
};

/**
 * Handle flight selection
 * @param {Object} flight - Selected flight data
 * @param {Event} event - Click event
 */
const selectFlight = (flight, event) => {
  if (!flight) return;
  
  try {
    // Prevent event bubbling if coming from a click event
    if (event) {
      event.stopPropagation();
    }
    
    // Check if this is a return flight
    const isReturnFlight = flight.isReturnFlight || false;
    const isRoundTrip = currentSearchCriteria?.tripType === 'roundtrip';
    
    // For round trips, validate return flight timing
    if (isRoundTrip && isReturnFlight && selectedFlights[0]) {
      const outboundFlight = selectedFlights[0];
      
      // Check if return date is same as departure date
      if (outboundFlight.date === flight.date) {
        // If same day, ensure return departure is after outbound arrival
        const outboundArrival = outboundFlight.arrivalTime;
        const returnDeparture = flight.departureTime;
        
        if (compareTimes(returnDeparture, outboundArrival) <= 0) {
          showToast('Return flight must depart after the outbound flight arrives', 'error');
          return;
        }
      }
      
      // Validate source and destination
      if (flight.source !== outboundFlight.destination || flight.destination !== outboundFlight.source) {
        showToast('Return flight must be from the destination of your outbound flight', 'error');
        return;
      }
    }
    
    // Update selected flights array
    if (isReturnFlight) {
      selectedFlights[1] = flight;
    } else {
      selectedFlights[0] = flight;
      
      // If we already had a return flight selected, clear it if it's no longer valid
      if (isRoundTrip && selectedFlights[1]) {
        const returnFlight = selectedFlights[1];
        if (returnFlight.source !== flight.destination || returnFlight.destination !== flight.source) {
          selectedFlights[1] = null;
          // Clear return flight selection in UI
          document.querySelectorAll('.return-flight').forEach(card => {
            card.classList.remove('selected');
          });
        }
      }
    }
    
    // Update UI
    updateFlightSelectionUI();
    
    // Update booking and trip summaries
    updateBookingSummary(flight);
    updateTripSummary();
    
    // Show success message
    const flightType = isReturnFlight ? 'Return' : 'Outbound';
    showToast(`${flightType} flight selected successfully!`, 'success');
    
  } catch (error) {
    console.error('Error selecting flight:', error);
    showToast('Failed to select flight. Please try again.', 'error');
  }
};

/**
 * Update flight selection UI
 */
const updateFlightSelectionUI = () => {
  const flightCards = document.querySelectorAll('.flight-card');
  
  flightCards.forEach(card => {
    const flightId = card.getAttribute('data-flight-id');
    const isSelected = selectedFlights.some(flight => 
      flight && (flight.id === flightId || flight._id === flightId)
    );
    
    // Toggle selected class
    card.classList.toggle('selected', isSelected);
    
    // Update the select text visibility
    const selectText = card.querySelector('.select-text');
    if (selectText) {
      selectText.style.opacity = isSelected ? '0' : '1';
    }
  });
  
  // Update next button state
  if (nextButton) {
    const isComplete = currentSearchCriteria?.tripType === 'oneway' 
      ? selectedFlights.length > 0 
      : selectedFlights.length === 2;
    
    nextButton.disabled = !isComplete;
    nextButton.classList.toggle('disabled', !isComplete);
  }
};

/**
 * Update booking summary with selected flight details
 * @param {Object} flight - Selected flight data
 */
const updateBookingSummary = (flight) => {
  const bookingSummary = document.getElementById('booking-summary');
  if (!bookingSummary) return;
  
  try {
    const passengers = currentSearchCriteria?.passengers || 1;
    let totalFare = 0;
    let summaryHTML = '';
    
    // Add outbound flight details if available
    if (selectedFlights[0]) {
      const outbound = selectedFlights[0];
      const outboundPrice = outbound.price || 0;
      totalFare += outboundPrice * passengers;
      
      summaryHTML += `
        <div class="flight-summary outbound">
          <h4>Outbound Flight</h4>
          <div class="flight-route">
            <span class="city">${outbound.source}</span>
            <i class="fas fa-arrow-right"></i>
            <span class="city">${outbound.destination}</span>
          </div>
          <div class="flight-info">
            <div class="flight-time">
              <span class="time">${formatTime(outbound.departureTime)} - ${formatTime(outbound.arrivalTime)}</span>
              <span class="date">${new Date(outbound.date).toDateString()}</span>
            </div>
            <div class="flight-airline">
              <span class="airline">${outbound.airline || 'Airline'}</span>
              <span class="flight-number">${outbound.flightNumber || ''}</span>
            </div>
          </div>
          <div class="flight-price">
            <span class="price">${formatPrice(outboundPrice)} x ${passengers} ${passengers > 1 ? 'passengers' : 'passenger'}</span>
            <span class="total">${formatPrice(outboundPrice * passengers)}</span>
          </div>
        </div>
      `;
    }
    
    // Add return flight details if available
    if (selectedFlights[1]) {
      const returnFlight = selectedFlights[1];
      const returnPrice = returnFlight.price || 0;
      totalFare += returnPrice * passengers;
      
      summaryHTML += `
        <div class="flight-summary return">
          <h4>Return Flight</h4>
          <div class="flight-route">
            <span class="city">${returnFlight.source}</span>
            <i class="fas fa-arrow-right"></i>
            <span class="city">${returnFlight.destination}</span>
          </div>
          <div class="flight-info">
            <div class="flight-time">
              <span class="time">${formatTime(returnFlight.departureTime)} - ${formatTime(returnFlight.arrivalTime)}</span>
              <span class="date">${new Date(returnFlight.date).toDateString()}</span>
            </div>
            <div class="flight-airline">
              <span class="airline">${returnFlight.airline || 'Airline'}</span>
              <span class="flight-number">${returnFlight.flightNumber || ''}</span>
            </div>
          </div>
          <div class="flight-price">
            <span class="price">${formatPrice(returnPrice)} x ${passengers} ${passengers > 1 ? 'passengers' : 'passenger'}</span>
            <span class="total">${formatPrice(returnPrice * passengers)}</span>
          </div>
        </div>
      `;
    }
    
    // Add total fare
    if (selectedFlights[0] || selectedFlights[1]) {
      summaryHTML += `
        <div class="total-fare">
          <span>Total Fare:</span>
          <span class="amount">${formatPrice(totalFare)}</span>
        </div>
      `;
    }
    
    bookingSummary.innerHTML = summaryHTML || '<div class="no-flights">No flights selected</div>';
    
  } catch (error) {
    console.error('Error updating booking summary:', error);
    bookingSummary.innerHTML = '<div class="error">Error loading booking summary</div>';
  }
};

// ... (rest of the code remains the same)
const updateTripSummary = () => {
  const summaryBox = document.getElementById('summary-box');
  const totalBox = document.getElementById('total-box');
  
  if (!summaryBox || !totalBox) return;
  
  try {
    if (selectedFlights.length === 0) {
      summaryBox.innerHTML = '<p>No flights selected</p>';
      totalBox.style.display = 'none';
      return;
    }
    totalBox.style.display = 'block';
    
  } catch (error) {
    console.error('Error updating trip summary:', error);
    summaryBox.innerHTML = '<p>Error loading trip details</p>';
    if (totalBox) totalBox.style.display = 'none';
  }
};

/**
 * Handle next button click to proceed to passenger details
 */
const handleNext = () => {
  if (!passengerSection) return;
  
  try {
    // Hide search results and show passenger section
    if (flightResults) {
      flightResults.style.display = 'none';
    }
    
    passengerSection.style.display = 'block';
    passengerSection.scrollIntoView({ behavior: 'smooth' });
    
    // Update trip summary in passenger section
    updateTripSummary();
    
  } catch (error) {
    console.error('Error navigating to passenger details:', error);
    showToast('An error occurred while processing your request.', 'error');
  }
};

/**
 * Handle flight selection
 */
const handleFlightSelection = (flight) => {
  if (!flight) return;
  
  try {
    // Update flight selection UI
    updateFlightSelectionUI();
    
    // Update booking summary
    updateBookingSummary(flight);
    
    // Show passenger details section
    if (passengerDetails) {
      passengerDetails.style.display = 'block';
      
      // Scroll to passenger details
      passengerDetails.scrollIntoView({ behavior: 'smooth' });
      
      // Set focus on the first input field
      const firstInput = passengerDetails.querySelector('input');
      if (firstInput) {
        firstInput.focus();
      }
    }
    
    showToast('Flight selected! Please enter passenger details.', 'success');
  } catch (error) {
    console.error('Error selecting flight:', error);
    showToast('Failed to select flight. Please try again.', 'error');
  }
};

// Initialize booking module when DOM is loaded
document.addEventListener('DOMContentLoaded', initBooking);
