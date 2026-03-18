const express = require("express");
const router = express.Router();
const User = require("../models/User");
const nodemailer = require("nodemailer");
const crypto = require("crypto");

// Email Transporter (using a placeholder config - user needs to update this)
// Email Transporter using environment variables
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});


// REGISTER PAGE
router.get("/register", (req, res) => {
    res.render("register");
});


// CREATE ACCOUNT
router.post("/register", async (req, res) => {
    const { u_register, email, password, confirmPassword } = req.body;
    const username = u_register;

    if (password !== confirmPassword) {
        return res.send("Passwords do not match!");
    }

    try {
        // 1. Check for existing user
        const existingUser = await User.findOne({
            $or: [{ username }, { email }]
        });

        if (existingUser) {
            return res.send("Username or Email already registerd!");
        }

        // 2. Strong Password Validation
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(password)) {
            return res.send("Password must be at least 8 characters long and include uppercase, lowercase, number, and special character.");
        }

        // 3. Create User
        const newUser = new User({
            username,
            email,
            password, // NOTE: In a real app, hash this with bcrypt
            role: "user"
        });

        await newUser.save();
        console.log("New user registered successfully:", newUser.username);

        // 4. Send Welcome Email
        const mailOptions = {
            from: "wellspringhospital@gmail.com",
            to: email,
            subject: "Account Created Successfully",
            text: `Hi ${username},\n\nYour account has been successfully created. You can now log in using your credentials.\n\nBest regards,\nWell Spring Hospital Team`
        };

        console.log("Attempting to send welcome email to:", email);
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.log("Email Error: Please check your credentials in routes/authRoutes.js. Error details:", error.message);
            } else {
                console.log("Welcome email sent successfully:", info.response);
            }
        });

        res.redirect("/login");

    } catch (error) {
        console.log(error);
        res.send("Registration error");
    }
});


// LOGIN PAGE
router.get("/login", (req, res) => {
    res.render("login");
});


// LOGIN
router.post("/login", async (req, res) => {
    const { u_login, u_password } = req.body;
    const username = u_login;
    const password = u_password;

    try {
        const user = await User.findOne({ username });

        if (!user) {
            return res.send("User not found");
        }

        // Compare hashed password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.send("Invalid password");
        }

        // SAVE SESSION
        req.session.user = {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role
        };

        if (user.role === "admin") {
            return res.redirect("/admin-dashboard");
        }

        res.redirect("/");
    } catch (error) {
        console.log(error);
        res.send("Login error");
    }
});


// FORGOT PASSWORD PAGE
router.get("/forgot-password", (req, res) => {
    res.render("forgot-password");
});

// FORGOT PASSWORD (SEND EMAIL)
router.post("/forgot-password", async (req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.send("No user found with that email address.");
        }

        // Generate reset token
        const token = crypto.randomBytes(20).toString("hex");
        user.resetPasswordToken = token;
        user.resetPasswordExpires = Date.now() + 3600000; // 1 hour

        await user.save();

        // Send reset email
        const mailOptions = {
            from: "wellspringhospital@gmail.com",
            to: user.email,
            subject: "Password Reset Request",
            text: `You are receiving this because you (or someone else) have requested the reset of the password for your account.\n\n` +
                `Please click on the following link, or paste this into your browser to complete the process:\n\n` +
                `http://${req.headers.host}/reset-password/${token}\n\n` +
                `If you did not request this, please ignore this email and your password will remain unchanged.\n`
        };

        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.log("Error sending email:", error);
            } else {
                console.log("Password reset email sent:", info.response);
            }
        });

        res.send("An e-mail has been sent to " + user.email + " with further instructions.");

    } catch (error) {
        console.log(error);
        res.send("Error processing forgot password request.");
    }
});

// RESET PASSWORD PAGE
router.get("/reset-password/:token", async (req, res) => {
    try {
        const user = await User.findOne({
            resetPasswordToken: req.params.token,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.send("Password reset token is invalid or has expired.");
        }

        res.render("reset-password", { token: req.params.token });

    } catch (error) {
        console.log(error);
        res.send("Error loading reset password page.");
    }
});

// RESET PASSWORD (UPDATE)
router.post("/reset-password/:token", async (req, res) => {
    try {
        const user = await User.findOne({
            resetPasswordToken: req.params.token,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.send("Password reset token is invalid or has expired.");
        }

        const { password } = req.body;

        // Strong Password Validation
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(password)) {
            return res.send("Password must be at least 8 characters long and include uppercase, lowercase, number, and special character.");
        }

        user.password = password; // NOTE: Hash this with bcrypt in a real app
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        res.redirect("/login");

    } catch (error) {
        console.log(error);
        res.send("Error resetting password.");
    }
});

// LOGOUT
router.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/login");
});


module.exports = router;