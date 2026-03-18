const express = require("express");
const router = express.Router();
const Appointment = require("../models/Appointment");

router.get("/profile", async (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    try {
        const appointments = await Appointment.find({
            userName: req.session.user.username
        });

        res.render("profile", {
            user: req.session.user,
            appointments: appointments
        });
    } catch (error) {
        console.log("Error loading profile:", error);
        res.send("Error loading profile");
    }
});

router.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/");
});

module.exports = router;