const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");


// ADMIN LOGIN PAGE
router.get("/admin", async (req,res)=>{

if(!req.session.user || req.session.user.role !== "admin"){
return res.redirect("/login");
}

const users = await User.find({role:"user"});

res.render("adminDashboard",{users});

});


// ADMIN LOGIN PROCESS
router.post("/admin-login", async (req, res) => {

    const { a_login, a_password } = req.body;
    const username = a_login;
    const password = a_password;

    try {
        const admin = await User.findOne({ 
            username: username, 
            role: "admin" 
        });

        if (!admin || !(await admin.comparePassword(password))) {
            return res.send("Invalid Admin Login");
        }

        req.session.user = {
            id: admin._id,
            username: admin.username,
            role: admin.role
        };

        res.redirect("/admin");
    } catch (err) {
        console.log(err);
        res.send("Admin login error");
    }
});


// ADMIN DASHBOARD
router.get("/admin", async (req, res) => {

    if (!req.session.user || req.session.user.role !== "admin") {
        return res.redirect("/admin/login");
    }

    const totalUsers = await User.countDocuments();
    const totalDoctors = await Doctor.countDocuments();
    const totalAppointments = await Appointment.countDocuments();

    const appointments = await Appointment.find()
        .populate("doctor")
        .populate("user");

    res.render("adminDashboard", {
        totalUsers,
        totalDoctors,
        totalAppointments,
        appointments
    });
});

module.exports = router;