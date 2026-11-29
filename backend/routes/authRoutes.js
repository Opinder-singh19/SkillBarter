
const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  getCurrentUser,
  updateCurrentUser,
  updateAccountSettings,
  changePassword,
  updatePreferences,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

// Authentication
router.post("/signup", registerUser);
router.post("/login", loginUser);

// Protected test API
router.get("/protected", protect, (req, res) => {
  res.json({
    success: true,
    message: "You are authenticated!",
    userId: req.userId,
  });
});

// Profile APIs
router.get("/me", protect, getCurrentUser);
router.put("/me", protect, updateCurrentUser);

// Settings APIs
router.put("/settings/profile", protect, updateAccountSettings);
router.put("/settings/password", protect, changePassword);
router.patch("/settings/preferences", protect, updatePreferences);

module.exports = router;
