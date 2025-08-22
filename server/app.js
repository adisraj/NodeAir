require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require('cors');
const {createTravels, deleteTravels} = require("./utils")
const {getSources, searchFlights} = require("./api")

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect(process.env.DATABASE_URL);

const db = mongoose.connection;
db.on('error', console.error.bind(console, "DB Connection error: "));
db.once("open", function () {
    console.log("DB Connected");
});

app.get("/ping", (req, res) => {
    res.json({
        message: "I'm alive"
    });
});

app.get('/createTravel', (req, res) => createTravels(req, res));
app.get('/deleteAllTravels', (req, res) => deleteTravels(req, res));
app.get('/api/sources', (req, res) => getSources(req, res));
app.get('/api/search', (req, res) => searchFlights(req, res));

app.listen(8000, () => {
    console.log('Server is running at port 8000');
});