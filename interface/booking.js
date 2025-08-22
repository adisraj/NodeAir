const searchResults = document.getElementById("searchResults");
const searchForm = document.getElementById("searchForm");
const searchButton = document.getElementById("searchButton");
const nextButton = document.getElementById('next-btn');
const flightResults = document.getElementById('flights-container');
const passengerDetails = document.getElementById("passenger-details-section");
var cost = 0;
let selectedFlight = null;

var flights;

document.addEventListener('DOMContentLoaded', function() {
    fetch('http://localhost:8000/api/sources')
      .then(response => response.json())  // Parse the response as JSON
      .then(sources => {
        const dropdowns = ['sourceDropdown', 'destDropdown']
        dropdowns.forEach(el => {
            const dropdown = document.getElementById(el);  // Get the dropdown element

        // Clear any existing options
        dropdown.innerHTML = '';

        // Create a default "Select" option
        const defaultOption = document.createElement('option');
        defaultOption.textContent = 'Select Source';
        defaultOption.disabled = true;
        defaultOption.selected = true;
        dropdown.appendChild(defaultOption);

        // Loop through the sources and create <option> elements
        sources.forEach(source => {
          const option = document.createElement('option');
          option.value = source;
          option.textContent = source;
          dropdown.appendChild(option);
        });
        })
    })
    .catch(error => {
    console.error('Error fetching sources:', error);
    });
});

function switchTripType(tripType) {
    const returnDateGroup = document.getElementById('return-date-group');
    const returnResultsContainer = document.getElementById('return-flight-results-container');

    // Update active tab style
    document.querySelectorAll('.tabs button').forEach((button) => {
        button.classList.remove('active');
    });
    if (tripType === 'oneway') {
        document.querySelector('.tabs button:nth-child(1)').classList.add('active');
    } else if (tripType === 'roundtrip') {
        document.querySelector('.tabs button:nth-child(2)').classList.add('active');
    }

    if (tripType === 'roundtrip') {
        // Show return date input
        returnDateGroup.style.display = 'block';

        // Ensure the return flight results container is displayed
        if (returnResultsContainer) {
            returnResultsContainer.style.display = 'block';

            // Perform calculation and display flights
            const destinationCode = document.getElementById('destDropdown').value;
            const originCode = document.getElementById('sourceDropdown').value;
            const returnDate = document.getElementById('return-date').value;

            calculateAndDisplayFlights(destinationCode, originCode, 'return-flight-results-container', returnDate, tripType);
        } else {
            console.error("Return flight results container not found.");
        }
    } else if (tripType === 'oneway') {
        // Hide return date input
        returnDateGroup.style.display = 'none';

        // Hide the return flight results container
        if (returnResultsContainer) {
            returnResultsContainer.style.display = 'none';
        }
    } else {
        console.error("Invalid trip type specified.");
    }
}

async function searchFlights() {
    const originName = document.getElementById('sourceDropdown').value;
    const destinationName = document.getElementById('destDropdown').value;
    const date = document.getElementById('departure-date').value;
      
    if (!originName || !destinationName || originName == destinationName) {
        alert('Please select valid origin and destination.');
        return;
    }

    searchForm.style.display = "none";
    searchResults.style.display = "block";
    
    const response = await fetch(`http://localhost:8000/api/search?source=${originName}&destination=${destinationName}&date=${date}`);
    document.getElementById("chosen-date").innerHTML = date
    const result = await response.json();
    flights = result;

    flightResults.innerHTML = ''; // Clear previous results

    if (response.ok) {
        if (result.length === 0) {
            flightResults.innerHTML = '<p>No flights found for the selected date.</p>';
        } else {
            var btnId = 0;
            result.forEach(flight => {
                const flightElement = document.createElement('button');
                flightElement.setAttribute("id", btnId);
                btnId++;
                flightElement.className = 'flight-result';
                flightElement.value = flight.price;
                flightElement.innerHTML = `
                <div class="flight-details">
                    <p><strong>Departure:</strong> ${date}, ${flight.departureTime}</p>
                    <p><strong>Arrival:</strong> ${flight.arrivalDate.split("T")[0]}, ${flight.arrivalTime}</p>
                </div>
                <div class="flight-cost">
                    <p><strong>Flight Cost (INR): &#8377 </strong> ${flight.price}</p>
                </div>
                `;
                flightResults.appendChild(flightElement);
                flightElement.addEventListener('click', event => {
                    if (selectedFlight) {
                        selectedFlight.classList.remove('selected');
                    }
                    selectedFlight = event.target.closest('.flight-result');
                    selectedFlight.classList.add('selected');
                    const fare = document.getElementById("total-fare");
                    cost = selectedFlight.value;
                    fare.innerText = parseInt(cost) * parseInt(document.getElementById("passengers").value);
                    nextButton.setAttribute("value", selectedFlight.id);
                });
            });
        }
    } else {
        alert(result.message || 'Error fetching flights');
    }
}

searchButton.addEventListener('click', searchFlights);

nextButton.addEventListener('click', event => {
    if(!nextButton.value) {
        alert("Select a flight");
        return;
    }

    searchResults.style.display = "none";
    passengerDetails.style.display = "grid";

    const currentFlight = flights[nextButton.value];
    function convertTimeToMinutes(timeStr) {
        let [hours, minutes] = timeStr.split(":").map(Number);
        return (hours * 60) + minutes;
    }
    let departureMinutes = convertTimeToMinutes(currentFlight["departureTime"]);
    let arrivalMinutes = convertTimeToMinutes(currentFlight["arrivalTime"]);
    let timeDifferenceInMinutes = arrivalMinutes - departureMinutes;
    if (timeDifferenceInMinutes < 0) {
        timeDifferenceInMinutes += 24 * 60;
    }
    let hours = Math.floor(timeDifferenceInMinutes / 60);
    let minutes = timeDifferenceInMinutes % 60;
    console.log(hours,minutes);
    document.getElementById("summary-box").innerHTML = `
    <p>${document.getElementById("passengers").value} Person(s)</p>
        <h4>Flight Summary</h4>
        <div class="flight-details">
            <div class="fare-type">Discounted fare</div>
            <p><strong>${currentFlight["source"]} - ${currentFlight["destination"]}</strong></p>
            <p>
                ${currentFlight["departureDate"].split("T")[0]} | 
                ${currentFlight["departureTime"]} - 
                ${currentFlight["arrivalTime"]} | 
                ${hours}h ${minutes}m | Non-Stop
            </p>
            <p>Check-in Baggage: 15KG | Hand Baggage: Up to 7KG</p>
        </div>
    `
    function getInsuranceValue() {
        let selectedInsurance = document.querySelector('input[name="insurance"]:checked');
        return selectedInsurance ? selectedInsurance.value : null;
    }

    if (getInsuranceValue() === "yes") {
        cost = 199 + parseInt(currentFlight["price"]) * parseInt(document.getElementById("passengers").value);
    } else if (getInsuranceValue() === "no"){
        cost = parseInt(currentFlight["price"]) * parseInt(document.getElementById("passengers").value);
    }
    // if (selectedFlight) {
    //     searchResults.style.display = "none";
    //     document.getElementById('passenger-details-section').style.display = "block";
    // } else {
    //     alert('Please select a flight before proceeding.');
    // }
});

document.getElementById("total-box").querySelector(".fare-box strong:last-child").textContent = `₹${cost}`;

// // Set the minimum departure date to today
// function setMinDepartureDate() {
//     const today = new Date();
//     const minDate = today.toISOString().split('T')[0]; // Format as yyyy-mm-dd
//     document.getElementById('departure-date').setAttribute('min', minDate);
// }
// setMinDepartureDate();

// // Update the minimum return date to match the departure date
// function updateReturnDateMin() {
//     const departureDate = document.getElementById('departure-date').value;
//     const returnDateInput = document.getElementById('return-date');

//     if (departureDate) {
//         returnDateInput.setAttribute('min', departureDate);
//     }
// }

// // Show or hide the return date based on trip type
// function switchTripType(type) {
//     const returnDateGroup = document.getElementById('return-date-group');
//     const returnDateInput = document.getElementById('return-date');

//     if (type === 'roundtrip') {
//         returnDateGroup.style.display = 'block';
//         updateReturnDateMin();
//     } else {
//         returnDateGroup.style.display = 'none';
//         returnDateInput.value = '';
//     }
// }