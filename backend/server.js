
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
console.log("DEBUG: server.js loaded successfully");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const requestRoutes = require("./routes/requestRoutes");
const messageRoutes = require("./routes/messageRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());


console.log("AUTH ROUTES:", typeof authRoutes);
console.log("USER ROUTES:", typeof userRoutes);
console.log("REQUEST ROUTES:", typeof requestRoutes);
console.log("MESSAGE ROUTES:", typeof messageRoutes);

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/messages", messageRoutes);


// Home Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to SkillBarter Backend!",
  });
});

// Start Server
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5001;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};
console.log("DEBUG: About to start server");

startServer();
