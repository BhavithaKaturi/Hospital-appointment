const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
    userName: String,
    doctor: String,
    date: String,
    time: String,
    problem: String,
    status: { type: String, default: "Booked" }
});

module.exports = mongoose.model("Appointment", appointmentSchema);