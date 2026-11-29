
const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// =====================================
// REGISTER USER
// =====================================

const registerUser = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Server error during registration",
    });
  }
};

// =====================================
// LOGIN USER
// =====================================

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter email and password",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};

// =====================================
// GET CURRENT USER
// =====================================

const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Fetch user error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch user",
    });
  }
};

// =====================================
// UPDATE PROFILE
// =====================================

const updateCurrentUser = async (req, res) => {
  try {
    const {
      fullName,
      location,
      bio,
      skillsOffered,
      skillsWanted,
    } = req.body;

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (fullName !== undefined) {
      if (
        typeof fullName !== "string" ||
        !fullName.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty",
        });
      }

      user.fullName = fullName.trim();
    }

    if (location !== undefined) {
      if (typeof location !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid location",
        });
      }

      user.location = location.trim();
    }

    if (bio !== undefined) {
      if (typeof bio !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid bio",
        });
      }

      user.bio = bio.trim();
    }

    if (skillsOffered !== undefined) {
      if (!Array.isArray(skillsOffered)) {
        return res.status(400).json({
          success: false,
          message: "Skills offered must be an array",
        });
      }

      user.skillsOffered = skillsOffered
        .filter(
          (skill) =>
            typeof skill === "string" && skill.trim()
        )
        .map((skill) => skill.trim());
    }

    if (skillsWanted !== undefined) {
      if (!Array.isArray(skillsWanted)) {
        return res.status(400).json({
          success: false,
          message: "Skills wanted must be an array",
        });
      }

      user.skillsWanted = skillsWanted
        .filter(
          (skill) =>
            typeof skill === "string" && skill.trim()
        )
        .map((skill) => skill.trim());
    }

    await user.save();

    const updatedUser = await User.findById(user._id)
      .select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Profile update error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update profile",
    });
  }
};

// =====================================
// UPDATE ACCOUNT SETTINGS
// =====================================

const updateAccountSettings = async (req, res) => {
  try {
    const { fullName, email, location, bio } = req.body;

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (fullName !== undefined) {
      if (
        typeof fullName !== "string" ||
        !fullName.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Full name is required",
        });
      }

      user.fullName = fullName.trim();
    }

    if (email !== undefined) {
      if (typeof email !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid email address",
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid email address",
        });
      }

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "This email is already registered",
        });
      }

      user.email = normalizedEmail;
    }

    if (location !== undefined) {
      if (typeof location !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid location",
        });
      }

      user.location = location.trim();
    }

    if (bio !== undefined) {
      if (typeof bio !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid bio",
        });
      }

      user.bio = bio.trim();
    }

    await user.save();

    const updatedUser = await User.findById(user._id)
      .select("-password");

    res.status(200).json({
      success: true,
      message: "Account settings updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Account settings error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update account settings",
    });
  }
};

// =====================================
// CHANGE PASSWORD
// =====================================

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all password fields",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters",
      });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    const samePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (samePassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Password change error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to change password",
    });
  }
};

// =====================================
// UPDATE NOTIFICATION & THEME SETTINGS
// =====================================

const updatePreferences = async (req, res) => {
  try {
    const { notificationPreferences, theme } = req.body;

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (notificationPreferences !== undefined) {
      if (
        !notificationPreferences ||
        typeof notificationPreferences !== "object" ||
        Array.isArray(notificationPreferences)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid notification preferences",
        });
      }

      const allowedKeys = [
        "email",
        "push",
        "requests",
        "messages",
      ];

      for (const key of allowedKeys) {
        if (
          notificationPreferences[key] !== undefined &&
          typeof notificationPreferences[key] !== "boolean"
        ) {
          return res.status(400).json({
            success: false,
            message: `Invalid ${key} notification setting`,
          });
        }
      }

      const currentPreferences =
        user.notificationPreferences?.toObject?.() ||
        user.notificationPreferences ||
        {};

      user.notificationPreferences = {
        ...currentPreferences,
        ...notificationPreferences,
      };
    }

    if (theme !== undefined) {
      if (!["light", "dark"].includes(theme)) {
        return res.status(400).json({
          success: false,
          message: "Theme must be light or dark",
        });
      }

      user.theme = theme;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "Preferences saved successfully",
      preferences: {
        notificationPreferences: user.notificationPreferences,
        theme: user.theme,
      },
    });
  } catch (error) {
    console.error("Preferences error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to save preferences",
    });
  }
};

// =====================================
// EXPORT
// =====================================

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  updateCurrentUser,
  updateAccountSettings,
  changePassword,
  updatePreferences,
};
