
const mongoose = require("mongoose");
const Message = require("../models/Message");
const User = require("../models/user");
const Request = require("../models/Request");

// =====================================
// CHECK ACCEPTED SKILL EXCHANGE
// =====================================

const hasAcceptedRequest = async (userId, otherUserId) => {
  return Request.exists({
    status: "Accepted",
    $or: [
      { sender: userId, receiver: otherUserId },
      { sender: otherUserId, receiver: userId },
    ],
  });
};

// =====================================
// GET ALL ACCEPTED CONVERSATIONS
// =====================================

const getConversations = async (req, res) => {
  try {
    const currentUserId = req.userId;

    if (!currentUserId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    console.log("========== CONVERSATION DEBUG ==========");
    console.log("Logged-in User ID:", currentUserId.toString());

    // 1. Find all accepted requests involving logged-in user
    const acceptedRequests = await Request.find({
      status: "Accepted",
      $or: [
        { sender: currentUserId },
        { receiver: currentUserId },
      ],
    });

    console.log("Accepted Requests Found:", acceptedRequests.length);

    // 2. Extract the other user's ID
    const allowedUserIds = [
      ...new Set(
        acceptedRequests.map((request) => {
          const senderId = request.sender.toString();
          const receiverId = request.receiver.toString();

          return senderId === currentUserId.toString()
            ? receiverId
            : senderId;
        })
      ),
    ];

    console.log("Accepted User IDs:", allowedUserIds);
    console.log("========================================");

    // No accepted requests
    if (allowedUserIds.length === 0) {
      return res.status(200).json({
        success: true,
        conversations: [],
      });
    }

    // 3. Fetch accepted users, even if they have never sent a message
    const acceptedUsers = await User.find({
      _id: { $in: allowedUserIds },
    }).select("fullName location");

    // 4. Fetch messages exchanged with accepted users
    const messages = await Message.find({
      $or: [
        {
          sender: currentUserId,
          receiver: { $in: allowedUserIds },
        },
        {
          sender: { $in: allowedUserIds },
          receiver: currentUserId,
        },
      ],
    })
      .populate("sender", "fullName location")
      .populate("receiver", "fullName location")
      .sort({ createdAt: -1 });

    // 5. Create a conversation for EVERY accepted user
    const conversations = new Map();

    acceptedUsers.forEach((user) => {
      conversations.set(user._id.toString(), {
        user,
        lastMessage: null,
        unread: 0,
      });
    });

    // 6. Add latest message and unread count
    messages.forEach((message) => {
      if (!message.sender || !message.receiver) {
        return;
      }

      const senderId = message.sender._id.toString();
      const receiverId = message.receiver._id.toString();

      const otherUserId =
        senderId === currentUserId.toString()
          ? receiverId
          : senderId;

      const conversation = conversations.get(otherUserId);

      if (!conversation) {
        return;
      }

      // Messages are sorted newest first
      if (!conversation.lastMessage) {
        conversation.lastMessage = message;
      }

      // Count unread messages received by logged-in user
      if (
        senderId === otherUserId &&
        receiverId === currentUserId.toString() &&
        !message.isRead
      ) {
        conversation.unread += 1;
      }
    });

    // 7. Sort conversations by latest message
    // Users without messages appear at the bottom
    const conversationList = Array.from(conversations.values());

    conversationList.sort((a, b) => {
      const dateA = a.lastMessage
        ? new Date(a.lastMessage.createdAt).getTime()
        : 0;

      const dateB = b.lastMessage
        ? new Date(b.lastMessage.createdAt).getTime()
        : 0;

      return dateB - dateA;
    });

    console.log("Final Conversations:", conversationList.length);

    return res.status(200).json({
      success: true,
      conversations: conversationList,
    });

  } catch (error) {
    console.error("Get conversations error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch conversations",
    });
  }
};

// =====================================
// GET MESSAGES WITH A PARTICULAR USER
// =====================================

const getMessages = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.userId;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (userId === currentUserId.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot chat with yourself",
      });
    }

    const otherUser = await User.findById(userId);

    if (!otherUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Only accepted users can access chat
    const accepted = await hasAcceptedRequest(
      currentUserId,
      userId
    );

    if (!accepted) {
      return res.status(403).json({
        success: false,
        message: "Chat is available only after a request is accepted",
      });
    }

    // Mark received messages as read
    await Message.updateMany(
      {
        sender: userId,
        receiver: currentUserId,
        isRead: false,
      },
      {
        $set: { isRead: true },
      }
    );

    // Fetch messages between both users
    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: userId },
        { sender: userId, receiver: currentUserId },
      ],
    })
      .populate("sender", "fullName")
      .populate("receiver", "fullName")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      messages,
      otherUser,
    });

  } catch (error) {
    console.error("Get messages error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch messages",
    });
  }
};

// =====================================
// SEND A MESSAGE
// =====================================

const sendMessage = async (req, res) => {
  try {
    const { userId } = req.params;
    const { text } = req.body;
    const currentUserId = req.userId;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid receiver ID",
      });
    }

    if (userId === currentUserId.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot message yourself",
      });
    }

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message cannot be empty",
      });
    }

    if (text.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 2000 characters",
      });
    }

    const receiver = await User.findById(userId);

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "Receiver not found",
      });
    }

    // Only accepted users can send messages
    const accepted = await hasAcceptedRequest(
      currentUserId,
      userId
    );

    if (!accepted) {
      return res.status(403).json({
        success: false,
        message: "Messaging is available only after a request is accepted",
      });
    }

    // Save message
    const newMessage = await Message.create({
      sender: currentUserId,
      receiver: userId,
      text: text.trim(),
    });

    await newMessage.populate("sender", "fullName");
    await newMessage.populate("receiver", "fullName");

    return res.status(201).json({
      success: true,
      message: "Message sent successfully",
      newMessage,
    });

  } catch (error) {
    console.error("Send message error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send message",
    });
  }
};

// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
  getConversations,
  getMessages,
  sendMessage,
};
