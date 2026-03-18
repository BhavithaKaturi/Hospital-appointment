// Quick diagnostic script - run with: node debug-appointments.js
require('dotenv').config();
const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
    userName: String,
    doctor: String,
    date: String,
    time: String,
    problem: String,
    status: String
});
const Appointment = mongoose.model('Appointment', appointmentSchema);

const userSchema = new mongoose.Schema({
    username: String,
    email: String,
    role: String
});
const User = mongoose.model('User', userSchema);

mongoose.connect('mongodb://127.0.0.1:27017/hospital')
    .then(async () => {
        console.log('MongoDB Connected\n');

        console.log('=== ALL USERS IN DATABASE ===');
        const users = await User.find({}, 'username email role');
        if (users.length === 0) {
            console.log('No users found!');
        } else {
            users.forEach(u => console.log(' -', JSON.stringify({ username: u.username, email: u.email, role: u.role })));
        }

        console.log('\n=== ALL APPOINTMENTS IN DATABASE ===');
        const appointments = await Appointment.find({});
        if (appointments.length === 0) {
            console.log('No appointments found! This means the save is failing or they are saved with different field names.');
        } else {
            appointments.forEach(a => console.log(' -', JSON.stringify(a)));
        }

        console.log('\n=== DIAGNOSIS ===');
        if (appointments.length === 0) {
            console.log('FIX NEEDED: Appointment save is not working - check appointmentRoutes.js POST /appointment');
        } else {
            const usersWithAppts = [...new Set(appointments.map(a => a.userName))];
            console.log('Appointments exist for userNames:', usersWithAppts);
            console.log('Compare this with your session username shown in profile page (without the @ prefix)');
        }

        await mongoose.disconnect();
    })
    .catch(err => {
        console.error('Connection error:', err.message);
        process.exit(1);
    });
