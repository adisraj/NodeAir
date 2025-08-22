// API Utility Functions
const API_BASE_URL = 'http://localhost:8000';

/**
 * Fetches data from the specified API endpoint
 * @param {string} endpoint - The API endpoint to fetch data from
 * @param {Object} options - Optional fetch options
 * @returns {Promise<Object>} - The parsed JSON response
 */
export const fetchData = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

/**
 * Fetches available flight sources/destinations
 * @returns {Promise<Array>} - Array of source/destination strings
 */
export const fetchSources = async () => {
  try {
    const response = await fetchData('/api/sources');
    return Array.isArray(response) ? response : [];
  } catch (error) {
    console.error('Error fetching sources:', error);
    return [];
  }
};

/**
 * Searches for flights based on criteria
 * @param {Object} criteria - Search criteria (source, destination, date, etc.)
 * @returns {Promise<Array>} - Array of flight objects
 */
export const searchFlights = async (criteria) => {
  try {
    const { source, destination, date } = criteria;
    
    if (!source || !destination || !date) {
      throw new Error('Source, destination, and date are required');
    }

    const queryParams = new URLSearchParams({
      source,
      destination,
      date: new Date(date).toISOString().split('T')[0] // Format as YYYY-MM-DD
    });
    
    const response = await fetchData(`/api/search?${queryParams}`);
    
    // Handle the response format from your backend
    if (response && response.error) {
      throw new Error(response.error);
    }
    
    return Array.isArray(response) ? response : [];
  } catch (error) {
    console.error('Error searching flights:', error);
    throw error;
  }
};

/**
 * Books a flight
 * @param {Object} bookingData - Booking details
 * @returns {Promise<Object>} - Booking confirmation
 */
export const bookFlight = async (bookingData) => {
  try {
    return await fetchData('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData)
    });
  } catch (error) {
    console.error('Error booking flight:', error);
    throw error;
  }
};
