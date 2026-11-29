
const Request = require("../models/Request");
const User = require("../models/user");

// =====================================
// CREATE A NEW SKILL EXCHANGE REQUEST
// =====================================

const createRequest = async (req, res) => {
  try {
    const {
      receiverId,
      offeredSkill,
      wantedSkill,
      message,
    } = req.body;

    if (!receiverId || !offeredSkill || !wantedSkill) {
      return res.status(400).json({
        success: false,
        message: "Receiver, offered skill and wanted skill are required",
      });
    }

    if (String(receiverId) === String(req.userId)) {
      return res.status(400).json({
        success: false,
        message: "You cannot send a request to yourself",
      });
    }

    const receiver = await User.findById(receiverId);

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "Receiver not found",
      });
    }

    const duplicateRequest = await Request.findOne({
      sender: req.userId,
      receiver: receiverId,
      status: { $in: ["Pending", "Accepted"] },
    });

    if (duplicateRequest) {
      return res.status(409).json({
        success: false,
        message: "You already have a pending or accepted request with this user",
      });
    }

    const newRequest = await Request.create({
      sender: req.userId,
      receiver: receiverId,
      offeredSkill: offeredSkill.trim(),
      wantedSkill: wantedSkill.trim(),
      message: typeof message === "string" ? message.trim() : "",
    });

    return res.status(201).json({
      success: true,
      message: "Skill exchange request sent successfully",
      request: newRequest,
    });

  } catch (error) {
    console.error("Create request error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create request",
    });
  }
};

// =====================================
// GET INCOMING AND OUTGOING REQUESTS
// =====================================

const getMyRequests = async (req, res) => {
  try {
    const incoming = await Request.find({
      receiver: req.userId,
    })
      .populate("sender", "fullName location")
      .populate("receiver", "fullName location")
      .sort({ createdAt: -1 });

    const outgoing = await Request.find({
      sender: req.userId,
    })
      .populate("sender", "fullName location")
      .populate("receiver", "fullName location")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      incoming,
      outgoing,
    });

  } catch (error) {
    console.error("Fetch requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch requests",
    });
  }
};

// =====================================
// ACCEPT, DECLINE OR COMPLETE REQUEST
// =====================================

const updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Accepted", "Declined", "Completed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request status",
      });
    }

    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    const currentUserId = String(req.userId);

    // Only receiver can accept or decline
    if (status === "Accepted" || status === "Declined") {
      if (String(request.receiver) !== currentUserId) {
        return res.status(403).json({
          success: false,
          message: "Only the receiver can respond to this request",
        });
      }

      if (request.status !== "Pending") {
        return res.status(400).json({
          success: false,
          message: "This request has already been processed",
        });
      }
    }

    // Either participant can complete an accepted request
    if (status === "Completed") {
      const isParticipant =
        String(request.sender) === currentUserId ||
        String(request.receiver) === currentUserId;

      if (!isParticipant) {
        return res.status(403).json({
          success: false,
          message: "You are not part of this request",
        });
      }

      if (request.status !== "Accepted") {
        return res.status(400).json({
          success: false,
          message: "Only accepted requests can be completed",
        });
      }
    }

    request.status = status;
    await request.save();

    return res.status(200).json({
      success: true,
      message: `Request ${status.toLowerCase()} successfully`,
      request,
    });

  } catch (error) {
    console.error("Update request error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update request",
    });
  }
};

// =====================================
// GET DASHBOARD STATISTICS
// =====================================

const getDashboardStats = async (req, res) => {
  try {
    const currentUserId = req.userId;

    // Include both sent and received requests
    const userFilter = {
      $or: [
        { sender: currentUserId },
        { receiver: currentUserId },
      ],
    };

    // Fetch all dashboard information together
    const [
      totalRequests,
      acceptedRequests,
      pendingRequests,
      completedRequests,
      recentActivity,
    ] = await Promise.all([
      Request.countDocuments(userFilter),

      Request.countDocuments({
        ...userFilter,
        status: "Accepted",
      }),

      Request.countDocuments({
        ...userFilter,
        status: "Pending",
      }),

      Request.countDocuments({
        ...userFilter,
        status: "Completed",
      }),

      Request.find(userFilter)
        .populate("sender", "fullName location")
        .populate("receiver", "fullName location")
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    return res.status(200).json({
      success: true,

      stats: {
        totalRequests,
        acceptedRequests,
        pendingRequests,
        completedRequests,
      },

      recentActivity,
    });

  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard statistics",
    });
  }
};

// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
  createRequest,
  getMyRequests,
  updateRequestStatus,
  getDashboardStats,
};
