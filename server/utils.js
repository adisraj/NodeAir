const { Travel, Booking } = require("./models");

const templateFlights = [
    {'source': 'Jaipur', 'destination': 'Bangalore', 'time': 112, 'price': 15000, 'slots': ['07:30', '11:15', '15:30', '20:45', '23:30']},
{'source': 'Jaipur', 'destination': 'Mumbai', 'time': 38, 'price': 5000, 'slots': ['07:30', '11:15', '14:15', '20:45', '22:30']},
{'source': 'Jaipur', 'destination': 'Kolkata', 'time': 98, 'price': 13000, 'slots': ['6:45', '16:00', '18:30', '20:30', '22:45']},
{'source': 'Jaipur', 'destination': 'Pune', 'time': 52, 'price': 7000, 'slots': ['11:45', '13:00', '15:45', '17:45', '19:15']},
{'source': 'Jaipur', 'destination': 'Goa', 'time': 75, 'price': 10000, 'slots': ['14:45', '16:15', '18:45', '20:00', '22:30']},
{'source': 'Jaipur', 'destination': 'Hyderabad', 'time': 90, 'price': 12000, 'slots': ['11:15', '13:45', '15:00', '17:30', '19:15']},
{'source': 'Jaipur', 'destination': 'Delhi', 'time': 21, 'price': 2800, 'slots': ['06:45', '08:30', '10:15', '12:45', '14:30']},
{'source': 'Jaipur', 'destination': 'Chennai', 'time': 128, 'price': 17000, 'slots': ['10:00', '12:30', '14:15', '16:45', '18:45']},
{'source': 'Jaipur', 'destination': 'Ahmedabad', 'time': 49, 'price': 6500, 'slots': ['13:15', '15:00', '17:15', '19:30', '21:00']},
{'source': 'Delhi', 'destination': 'Bangalore', 'time': 135, 'price': 18000, 'slots': ['15:30', '17:15', '19:30', '21:15', '23:45']},
{'source': 'Delhi', 'destination': 'Mumbai', 'time': 105, 'price': 14000, 'slots': ['13:15', '15:30', '17:30', '19:15', '21:15']},
{'source': 'Delhi', 'destination': 'Kolkata', 'time': 112, 'price': 15000, 'slots': ['06:15', '08:15', '10:15', '12:00', '14:00']},
{'source': 'Delhi', 'destination': 'Pune', 'time': 98, 'price': 13000, 'slots': ['11:30', '13:45', '15:15', '17:45', '19:30']},
{'source': 'Delhi', 'destination': 'Goa', 'time': 128, 'price': 17000, 'slots': ['10:30', '12:15', '14:15', '16:00', '18:30']},
{'source': 'Delhi', 'destination': 'Hyderabad', 'time': 112, 'price': 15000, 'slots': ['15:15', '17:45', '19:45', '21:00', '23:00']},
{'source': 'Delhi', 'destination': 'Chennai', 'time': 150, 'price': 20000, 'slots': ['14:30', '16:30', '18:00', '20:45', '22:45']},
{'source': 'Delhi', 'destination': 'Ahmedabad', 'time': 68, 'price': 9000, 'slots': ['06:30', '08:00', '10:00', '12:00', '14:15']},
{'source': 'Chennai', 'destination': 'Bangalore', 'time': 22, 'price': 3000, 'slots': ['07:30', '09:00', '11:00', '13:15', '15:45']},
{'source': 'Chennai', 'destination': 'Mumbai', 'time': 98, 'price': 13000, 'slots': ['08:15', '17:00', '19:45', '21:45', '23:15']},
{'source': 'Chennai', 'destination': 'Kolkata', 'time': 112, 'price': 15000, 'slots': ['09:45', '11:15', '13:30', '15:45', '17:45']},
{'source': 'Chennai', 'destination': 'Pune', 'time': 90, 'price': 12000, 'slots': ['06:30', '08:45', '10:30', '12:45', '14:15']},
{'source': 'Chennai', 'destination': 'Goa', 'time': 112, 'price': 15000, 'slots': ['13:45', '15:00', '17:15', '19:00', '21:30']},
{'source': 'Chennai', 'destination': 'Hyderabad', 'time': 49, 'price': 6500, 'slots': ['10:15', '12:15', '14:30', '16:00', '18:15']},
{'source': 'Chennai', 'destination': 'Delhi', 'time': 150, 'price': 20000, 'slots': ['15:30', '17:00', '19:30', '21:15', '23:30']},
{'source': 'Chennai', 'destination': 'Ahmedabad', 'time': 112, 'price': 15000, 'slots': ['08:15', '10:00', '12:30', '14:30', '16:30']},
{'source': 'Chennai', 'destination': 'Jaipur', 'time': 128, 'price': 17000, 'slots': ['08:00', '16:45', '18:15', '20:15', '22:15']},
{'source': 'Hyderabad', 'destination': 'Bangalore', 'time': 52, 'price': 7000, 'slots': ['08:30', '10:00', '12:45', '14:45', '16:15']},
{'source': 'Hyderabad', 'destination': 'Mumbai', 'time': 52, 'price': 7000, 'slots': ['07:15', '10:45', '18:45', '20:00', '22:00']},
{'source': 'Hyderabad', 'destination': 'Kolkata', 'time': 98, 'price': 13000, 'slots': ['08:30', '10:30', '12:30', '14:00', '16:15']},
{'source': 'Hyderabad', 'destination': 'Pune', 'time': 38, 'price': 5000, 'slots': ['14:00', '16:00', '18:00', '20:30', '22:15']},
{'source': 'Hyderabad', 'destination': 'Goa', 'time': 60, 'price': 8000, 'slots': ['13:15', '15:45', '17:00', '19:15', '21:30']},
{'source': 'Hyderabad', 'destination': 'Delhi', 'time': 112, 'price': 15000, 'slots': ['07:45', '09:15', '12:00', '16:30', '22:00']},
{'source': 'Hyderabad', 'destination': 'Chennai', 'time': 49, 'price': 6500, 'slots': ['11:00', '13:15', '15:15', '17:45', '19:00']},
{'source': 'Hyderabad', 'destination': 'Ahmedabad', 'time': 90, 'price': 12000, 'slots': ['08:00', '10:30', '12:30', '14:00', '16:15']},
{'source': 'Hyderabad', 'destination': 'Jaipur', 'time': 90, 'price': 12000, 'slots': ['7:15', '10:15', '18:45', '20:00', '22:30']},
{'source': 'Ahmedabad', 'destination': 'Bangalore', 'time': 112, 'price': 15000, 'slots': ['11:15', '13:00', '15:15', '17:15', '19:45']},
{'source': 'Ahmedabad', 'destination': 'Mumbai', 'time': 38, 'price': 5000, 'slots': ['6:30', '10:00', '18:00', '20:00', '22:15']},
{'source': 'Ahmedabad', 'destination': 'Kolkata', 'time': 112, 'price': 15000, 'slots': ['7:15', '16:15', '18:45', '20:30', '22:30']},
{'source': 'Ahmedabad', 'destination': 'Pune', 'time': 52, 'price': 7000, 'slots': ['11:30', '13:00', '15:45', '17:45', '19:00']},
{'source': 'Ahmedabad', 'destination': 'Goa', 'time': 75, 'price': 10000, 'slots': ['6:45', '10:00', '18:00', '20:15', '22:30']},
{'source': 'Ahmedabad', 'destination': 'Hyderabad', 'time': 90, 'price': 12000, 'slots': ['07:15', '09:00', '11:30', '13:00', '15:00']},
{'source': 'Ahmedabad', 'destination': 'Delhi', 'time': 68, 'price': 9000, 'slots': ['08:00', '10:00', '12:15', '14:30', '16:30']},
{'source': 'Ahmedabad', 'destination': 'Chennai', 'time': 112, 'price': 15000, 'slots': ['09:00', '11:45', '13:00', '15:45', '17:30']},
{'source': 'Ahmedabad', 'destination': 'Jaipur', 'time': 49, 'price': 6500, 'slots': ['10:15', '12:30', '14:00', '16:00', '18:00']},
{'source': 'Goa', 'destination': 'Bangalore', 'time': 38, 'price': 5000, 'slots': ['11:30', '13:15', '15:30', '17:15', '19:15']},
{'source': 'Goa', 'destination': 'Mumbai', 'time': 38, 'price': 5000, 'slots': ['7:45', '16:00', '18:45', '20:30', '22:15']},
{'source': 'Goa', 'destination': 'Kolkata', 'time': 112, 'price': 15000, 'slots': ['08:30', '10:15', '12:00', '14:00', '16:30']},
{'source': 'Goa', 'destination': 'Pune', 'time': 52, 'price': 7000, 'slots': ['09:30', '11:00', '13:30', '15:15', '17:45']},
{'source': 'Goa', 'destination': 'Hyderabad', 'time': 60, 'price': 8000, 'slots': ['11:45', '13:30', '15:00', '17:00', '19:15']},
{'source': 'Goa', 'destination': 'Delhi', 'time': 128, 'price': 17000, 'slots': ['07:30', '09:45', '11:45', '13:30', '15:30']},
{'source': 'Goa', 'destination': 'Chennai', 'time': 112, 'price': 15000, 'slots': ['12:15', '14:00', '16:00', '18:30', '20:00']},
{'source': 'Goa', 'destination': 'Ahmedabad', 'time': 75, 'price': 10000, 'slots': ['13:45', '15:15', '17:15', '19:45', '21:45']},
{'source': 'Goa', 'destination': 'Jaipur', 'time': 75, 'price': 10000, 'slots': ['14:00', '16:00', '18:15', '20:30', '22:45']},
{'source': 'Pune', 'destination': 'Bangalore', 'time': 52, 'price': 7000, 'slots': ['12:15', '14:30', '16:00', '18:45', '20:30']},
{'source': 'Pune', 'destination': 'Mumbai', 'time': 11, 'price': 1500, 'slots': ['09:00', '11:30', '13:00', '15:00', '17:30']},
{'source': 'Pune', 'destination': 'Kolkata', 'time': 98, 'price': 13000, 'slots': ['07:00', '09:00', '11:00', '13:30', '15:00']},
{'source': 'Pune', 'destination': 'Goa', 'time': 52, 'price': 7000, 'slots': ['06:30', '11:45', '18:00', '20:45', '22:45']},
{'source': 'Pune', 'destination': 'Hyderabad', 'time': 38, 'price': 5000, 'slots': ['13:15', '15:00', '17:15', '19:15', '21:15']},
{'source': 'Pune', 'destination': 'Delhi', 'time': 98, 'price': 13000, 'slots': ['07:45', '09:45', '11:45', '13:30', '15:30']},
{'source': 'Pune', 'destination': 'Chennai', 'time': 90, 'price': 12000, 'slots': ['13:45', '15:45', '17:15', '19:30', '21:45']},
{'source': 'Pune', 'destination': 'Ahmedabad', 'time': 52, 'price': 7000, 'slots': ['06:15', '10:30', '14:45', '21:00', '23:30']},
{'source': 'Pune', 'destination': 'Jaipur', 'time': 52, 'price': 7000, 'slots': ['10:00', '12:30', '14:30', '16:45', '18:45']},
{'source': 'Kolkata', 'destination': 'Bangalore', 'time': 112, 'price': 15000, 'slots': ['07:15', '09:45', '11:00', '13:30', '15:15']},
{'source': 'Kolkata', 'destination': 'Mumbai', 'time': 112, 'price': 15000, 'slots': ['15:15', '17:30', '19:45', '21:30', '23:45']},
{'source': 'Kolkata', 'destination': 'Pune', 'time': 98, 'price': 13000, 'slots': ['06:00', '08:45', '10:15', '12:15', '14:15']},
{'source': 'Kolkata', 'destination': 'Goa', 'time': 112, 'price': 15000, 'slots': ['11:15', '13:45', '15:45', '17:45', '19:15']},
{'source': 'Kolkata', 'destination': 'Hyderabad', 'time': 98, 'price': 13000, 'slots': ['12:15', '14:00', '16:15', '18:15', '20:30']},
{'source': 'Kolkata', 'destination': 'Delhi', 'time': 112, 'price': 15000, 'slots': ['8:30', '11:30', '15:30', '20:15', '22:15']},
{'source': 'Kolkata', 'destination': 'Chennai', 'time': 112, 'price': 15000, 'slots': ['07:15', '10:30', '19:00', '21:45', '23:30']},
{'source': 'Kolkata', 'destination': 'Ahmedabad', 'time': 112, 'price': 15000, 'slots': ['15:00', '17:30', '19:30', '21:00', '23:30']},
{'source': 'Kolkata', 'destination': 'Jaipur', 'time': 98, 'price': 13000, 'slots': ['10:00', '12:30', '14:30', '16:15', '18:15']},
{'source': 'Mumbai', 'destination': 'Bangalore', 'time': 52, 'price': 7000, 'slots': ['08:30', '10:00', '12:45', '14:00', '16:15']},
{'source': 'Mumbai', 'destination': 'Kolkata', 'time': 112, 'price': 15000, 'slots': ['08:45', '11:45', '18:00', '20:45', '22:00']},
{'source': 'Mumbai', 'destination': 'Pune', 'time': 11, 'price': 1500, 'slots': ['08:00', '10:15', '12:45', '14:00', '16:30']},
{'source': 'Mumbai', 'destination': 'Goa', 'time': 38, 'price': 5000, 'slots': ['06:15', '17:45', '19:30', '21:15', '23:45']},
{'source': 'Mumbai', 'destination': 'Hyderabad', 'time': 52, 'price': 7000, 'slots': ['07:45', '09:45', '19:00', '21:15', '23:30']},
{'source': 'Mumbai', 'destination': 'Delhi', 'time': 105, 'price': 14000, 'slots': ['07:00', '16:15', '18:30', '20:15', '22:00']},
{'source': 'Mumbai', 'destination': 'Chennai', 'time': 98, 'price': 13000, 'slots': ['15:00', '17:30', '19:45', '21:45', '23:15']},
{'source': 'Mumbai', 'destination': 'Ahmedabad', 'time': 38, 'price': 5000, 'slots': ['09:30', '11:15', '13:30', '15:45', '17:30']},
{'source': 'Mumbai', 'destination': 'Jaipur', 'time': 38, 'price': 5000, 'slots': ['15:00', '17:30', '19:30', '21:15', '23:45']},
{'source': 'Bangalore', 'destination': 'Mumbai', 'time': 52, 'price': 7000, 'slots': ['11:00', '13:45', '15:45', '17:00', '19:15']},
{'source': 'Bangalore', 'destination': 'Kolkata', 'time': 112, 'price': 15000, 'slots': ['06:30', '11:00', '18:30', '20:45', '22:15']},
{'source': 'Bangalore', 'destination': 'Pune', 'time': 52, 'price': 7000, 'slots': ['13:00', '15:45', '17:45', '19:30', '21:30']},
{'source': 'Bangalore', 'destination': 'Goa', 'time': 38, 'price': 5000, 'slots': ['11:45', '13:00', '15:00', '17:15', '19:00']},
{'source': 'Bangalore', 'destination': 'Hyderabad', 'time': 52, 'price': 7000, 'slots': ['11:45', '13:45', '15:15', '17:00', '19:00']},
{'source': 'Bangalore', 'destination': 'Delhi', 'time': 135, 'price': 18000, 'slots': ['08:15', '10:15', '12:15', '14:30', '16:45']},
{'source': 'Bangalore', 'destination': 'Chennai', 'time': 22, 'price': 3000, 'slots': ['07:00', '17:15', '19:45', '21:45', '23:15']},
{'source': 'Bangalore', 'destination': 'Ahmedabad', 'time': 112, 'price': 15000, 'slots': ['10:00', '12:45', '14:15', '16:15', '18:15']},
{'source': 'Bangalore', 'destination': 'Jaipur', 'time': 112, 'price': 15000, 'slots': ['07:45', '09:00', '11:45', '13:15', '15:45']},
   ];
  
   const createTravels = async (req, res) => {
    try {
        const today = new Date();
        const endDate = new Date(today);
        endDate.setDate(today.getDate() + 300);

        const allFlights = [];
        for (let date = new Date(today); date <= endDate; date.setDate(date.getDate() + 1)) {
            const currentDate = date.toISOString().split("T")[0];

            templateFlights.forEach(flight => {
                flight.slots.forEach(slot => {
                    const [hours, minutes] = slot.split(":");
                    const departureDateTime = new Date(date);
                    departureDateTime.setHours(hours, minutes, 0, 0);

                    const formatTime = (dateTime) => {
                        const hours = dateTime.getHours().toString().padStart(2, '0');
                        const minutes = dateTime.getMinutes().toString().padStart(2, '0');
                        return `${hours}:${minutes}`;
                    };

                    const departureTimeFormatted = formatTime(departureDateTime);

                    const arrivalDateTime = new Date(departureDateTime);
                    arrivalDateTime.setMinutes(departureDateTime.getMinutes() + flight.time);

                    const arrivalDate = new Date(arrivalDateTime);
                    let arrivalDateFormatted = arrivalDate.toISOString().split("T")[0];

                    if (arrivalDateTime.getDate() !== departureDateTime.getDate()) {
                        arrivalDateFormatted = arrivalDate.toISOString().split("T")[0];
                    }

                    const arrivalTimeFormatted = formatTime(arrivalDateTime);

                    const travel = {
                        source: flight.source,
                        destination: flight.destination,
                        departureDate: currentDate,
                        departureTime: departureTimeFormatted,
                        arrivalDate: arrivalDateFormatted,
                        arrivalTime: arrivalTimeFormatted,
                        price: flight.price
                    };

                    allFlights.push(new Travel(travel));
                });
            });
        }

        await Travel.insertMany(allFlights);
        res.status(200).json({ message: "All travel records created successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const deleteTravels = async (req, res) => {
    try {
        await Travel.deleteMany({});
        res.status(200).json({ message: 'All travel records deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {createTravels, deleteTravels}