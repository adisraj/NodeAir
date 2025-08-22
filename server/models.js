const mongoose = require("mongoose");

const travelSchema = new mongoose.Schema({
    source: { type: String, required: true },
    destination: { type: String, required: true },
    departureDate: { type: Date, required: true },
    departureTime: { type: String, required: true },
    arrivalDate: { type: Date, required: true },
    arrivalTime: { type: String, required: true },
    price: { type: Number, required: true }
});

const bookingSchema = new mongoose.Schema({
    name: { type: String, required: true },
    travelDetails: { 
        type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Travel' }], 
        validate: {
            validator: function(value) {
                return this.bookingType === 'One Way' ? value.length === 1 : value.length === 2;
            },
            message: props => `Number of travel details must match the booking type: One for 'One Way' or Two for 'Two Way'.`
        },
        required: true
    },
    phoneNumber: { type: String, required: true },
    emailId: { type: String, required: true },
    numberOfPassengers: { type: Number, required: true },
    bookingType: { type: String, enum: ['One Way', 'Two Way'], required: true }
});


const Travel = mongoose.model('Travel', travelSchema);
const Booking = mongoose.model('Booking', bookingSchema);
module.exports = {Travel, Booking}