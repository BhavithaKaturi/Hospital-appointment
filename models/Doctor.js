const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema({
    name: String,
    specialization: String,
    experience: String,
    description: String,
    image: String
});

module.exports = mongoose.model("Doctor", doctorSchema);