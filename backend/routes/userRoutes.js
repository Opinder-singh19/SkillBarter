
const express = require("express");
const router = express.Router();

const { getDiscoverUsers } = require("../controllers/userController");
const protect = require("../middleware/authMiddleware");

router.get("/", protect, getDiscoverUsers);

module.exports = router;
