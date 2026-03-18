require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const Appointment = require("./models/Appointment");
const Doctor = require("./models/Doctor");
const User = require("./models/User");

const adminRoutes = require("./routes/adminRoutes");
const authRoutes = require("./routes/authRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const profileRoutes = require("./routes/profileRoutes");

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));

app.set("view engine", "ejs");
app.set("views", "./views");
function isLoggedIn(req, res, next) {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    next();
}
// Session
app.use(session({
    secret: process.env.SESSION_SECRET || "hospitalSecretKey",
    resave: false,
    saveUninitialized: false
}));

// Make session user available in all pages
app.use((req, res, next) => {
    res.locals.user = req.session.user;
    next();
});


// Database connection
mongoose.connect("mongodb://127.0.0.1:27017/hospital")
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log(err));


// Routes
app.use("/", authRoutes);
app.use("/", adminRoutes);

app.use("/", appointmentRoutes);
app.use(profileRoutes);


// Home page
app.get("/", async (req, res) => {
    const doctors = await Doctor.find();
    res.render("index", { doctors });
});

app.get("/dashboard", (req, res) => {
    res.render("dashboard");
});


// Redirect legacy user-dashboard to profile
app.get("/user-dashboard", (req, res) => {
    res.redirect("/profile");
});
app.get("/book/:doctor", isLoggedIn, (req, res) => {

    const doctor = req.params.doctor;

    const today = new Date().toISOString().split("T")[0];

    res.render("book", {
        doctor: doctor,
        today: today,
        messages: []
    });

});


const servicesData = {
    'cardiology': {
        title: 'Cardiology',
        icon: 'fas fa-heartbeat',
        image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
        description: 'Quality heart care using the latest technology and treatments.',
        fullDescription: 'Our cardiology department is dedicated to providing the highest quality of care for patients with heart conditions. We offer a full range of services, including diagnostic testing, treatment, and rehabilitation. Our team of experts includes board-certified cardiologists, cardiac surgeons, and specialized nurses.',
        features: ['Advanced Diagnostics', 'Interventional Cardiology', 'Cardiac Rehabilitation', 'Heart Surgery Specialists']
    },
    'dental-care': {
        title: 'Dental Care',
        icon: 'fas fa-tooth',
        image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
        description: 'Complete dental services for all ages.',
        fullDescription: 'We provide comprehensive dental care for patients of all ages. From routine cleanings and checkups to advanced restorative and cosmetic procedures, our team is committed to helping you achieve a healthy, beautiful smile. We use the latest dental technology to ensure your comfort and provide the best possible care.',
        features: ['Teeth Whitening', 'Dental Implants', 'Orthodontics', 'General Dentistry']
    },
    'radiology': {
        title: 'Radiology',
        icon: 'fas fa-x-ray',
        image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
        description: 'Accurate imaging for precise diagnosis.',
        fullDescription: 'Our radiology department provides a wide range of imaging services to help our doctors provide accurate diagnoses and effective treatments. We use state-of-the-art technology, including MRI, CT scans, and X-rays, to provide high-quality images. Our team of radiologists and technicians is committed to providing safe and efficient care.',
        features: ['MRI & CT Scans', 'X-Ray & Ultrasound', 'Mammography', 'Interventional Radiology']
    },
    'eye-care': {
        title: 'Eye Care',
        icon: 'fas fa-eye',
        image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
        description: 'Comprehensive vision care services.',
        fullDescription: 'Our eye care department provides comprehensive vision care services, from routine eye exams to advanced surgical procedures. We are committed to helping you maintain healthy vision and providing the best possible care for your eyes. Our team of ophthalmologists and optometrists is dedicated to providing personalized care.',
        features: ['Cataract Surgery', 'LASIK Consultation', 'Glaucoma Treatment', 'Comprehensive Eye Exams']
    },
    'pediatrics': {
        title: 'Pediatrics',
        icon: 'fas fa-baby',
        image: 'https://shifaahospital.org/wp-content/uploads/2024/09/pediatrics-1551247647.jpg',
        description: 'Specialized care for children and infants.',
        fullDescription: 'Our pediatrics department provides comprehensive medical care for infants, children, and adolescents. We are committed to providing a child-friendly environment and personalized care for our young patients. Our team of pediatricians and specialized nurses is dedicated to helping children stay healthy and happy.',
        features: ['Well-Child Visits', 'Immunizations', 'Specialized Pediatric Care', 'Childhood Illness Treatment']
    },
    'neurology': {
        title: 'Neurology',
        icon: 'fas fa-brain',
        image: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
        description: 'Expert care for neurological conditions.',
        fullDescription: 'Our neurology department provides specialized care for patients with conditions of the brain, spinal cord, and nervous system. We use advanced diagnostic testing and the latest treatments to help our patients achieve the best possible outcomes. Our team of neurologists and specialized nurses is dedicated to providing compassionate care.',
        features: ['Stroke Care', 'Epilepsy Management', 'Multiple Sclerosis Treatment', 'Neuromuscular Disorders']
    }
};

app.get("/service/:name", (req, res) => {
    const serviceName = req.params.name;
    const service = servicesData[serviceName];

    if (service) {
        res.render("service-detail", { service });
    } else {
        res.status(404).send("Service not found");
    }
});

// Server start
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});