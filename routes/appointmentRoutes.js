const express = require("express");
const router = express.Router();

const Appointment = require("../models/Appointment");
const User = require("../models/User");
const Doctor = require("../models/Doctor");


// ADMIN LOGIN PAGE
router.get("/admin/login", (req, res) => {
    res.render("adminLogin");
});


// ADMIN LOGIN CHECK
router.post("/admin/login", (req, res) => {

    const { a_login, a_password } = req.body;
    const username = a_login;
    const password = a_password;

    if (username === "bhavitha" && password === "bhavitha05") {
        req.session.admin = true;
        req.session.user = { username: "bhavitha", role: "admin" }; // Ensure compatibility with other admin checks
        res.redirect("/admin/dashboard");
    } else {
        res.send("Invalid Admin Login");
    }

});


// ADMIN DASHBOARD
router.get("/admin/dashboard", async (req, res) => {

    if (!req.session.admin) {
        return res.redirect("/admin/login");
    }

    const users = await User.find();
    const appointments = await Appointment.find();

    res.render("adminDashboard", { users, appointments });

});


// OPEN BOOK APPOINTMENT PAGE
router.get("/book/:id", async (req, res) => {

    const doctor = await Doctor.findById(req.params.id);

    const today = new Date().toISOString().split("T")[0];

    res.render("book", { doctor, today, messages: [] });

});

// SAVE APPOINTMENT
router.post("/appointment", async (req, res) => {

    try {
        // DEBUG: log what we receive
        console.log("=== APPOINTMENT SAVE DEBUG ===");
        console.log("Body received:", req.body);
        console.log("Session user:", req.session ? req.session.user : "NO SESSION");

        const { doctor_name, date, time, problem } = req.body;
        const userName = req.session && req.session.user ? req.session.user.username : null;

        if (!userName) {
            return res.redirect("/login");
        }

        // --- NEW: Check if this slot is already taken ---
        const existingAppointment = await Appointment.findOne({
            doctor: doctor_name,
            date: date,
            time: time
        });

        if (existingAppointment) {
            // Re-render the booking page with an error message
            const doctor = await Doctor.findOne({ name: doctor_name });
            const today = new Date().toISOString().split("T")[0];
            return res.render("book", {
                doctor,
                today,
                messages: [{ type: 'error', text: 'This time slot is already filled for ' + doctor_name + '. Please choose another time.' }]
            });
        }

        // --- NEW: Time Validation (Must be > 1 hour from now) ---
        const appointmentDateTime = new Date(`${date}T${time}`);
        const oneHourFromNow = new Date();
        oneHourFromNow.setHours(oneHourFromNow.getHours() + 1);

        if (appointmentDateTime < oneHourFromNow) {
            const doctor = await Doctor.findOne({ name: doctor_name });
            const today = new Date().toISOString().split("T")[0];
            return res.render("book", {
                doctor,
                today,
                messages: [{ type: 'error', text: 'Appointment time must be at least 1 hour greater than the current time.' }]
            });
        }

        const newAppointment = new Appointment({
            userName,
            doctor: doctor_name,
            date,
            time,
            problem,
            status: "Booked" // Changed from Pending
        });

        const saved = await newAppointment.save();
        res.redirect("/profile");

    } catch (err) {
        console.log("ERROR saving appointment:", err);
        res.send("Error booking appointment: " + err.message);
    }

});


// DELETE APPOINTMENT
router.post("/appointment/delete/:id", async (req, res) => {
    try {
        if (!req.session.user) {
            return res.redirect("/login");
        }

        await Appointment.findByIdAndDelete(req.params.id);
        res.redirect("/profile");
    } catch (err) {
        console.log("Error deleting appointment:", err);
        res.send("Error deleting appointment");
    }
});

module.exports = router;