// Show login page
app.get("/login", (req, res) => {
    res.render("login");
});

// Handle login
app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email, password });

    if (user) {
        res.redirect("/");
    } else {
        res.send("Invalid credentials");
    }
});