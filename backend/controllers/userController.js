
const User = require("../models/user");

// Get all users except the currently logged-in user
const getDiscoverUsers = async (req, res) => {
  try {
    const users = await User.find({
      _id: { $ne: req.userId },
    })
      .select("fullName location bio skillsOffered skillsWanted createdAt")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Discover users error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch users",
    });
  }
};

module.exports = { getDiscoverUsers };
