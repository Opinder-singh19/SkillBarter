
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createRequest,
  getMyRequests,
  updateRequestStatus,
  getDashboardStats,
} = require("../controllers/requestController");

// All request routes require login
router.use(protect);

// Dashboard statistics
router.get("/dashboard/stats", getDashboardStats);

// Create a request
router.post("/", createRequest);

// Get incoming and outgoing requests
router.get("/", getMyRequests);

// Accept, decline or complete a request
router.patch("/:id/status", updateRequestStatus);

module.exports = router;
