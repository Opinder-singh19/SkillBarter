const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    console.log("Step 1: Starting MongoDB connection...");

    console.log(
      "Step 2: MONGO_URI exists:",
      Boolean(process.env.MONGO_URI)
    );

    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("Step 3: MongoDB connected successfully!");

  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    throw error;
  }
};

module.exports = connectDB;