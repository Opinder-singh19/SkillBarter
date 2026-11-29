
import { useState, useEffect, useCallback } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import API_BASE_URL from "../api";

import {
  LayoutDashboard,
  Users,
  Send,
  MessageCircle,
  UserRound,
  Settings,
  Search,
  Paperclip,
  Smile,
  SendHorizontal,
  MoreVertical,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import "./Messages.css";

// =====================================
// SIDEBAR MENU
// =====================================

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, link: "/dashboard" },
  { name: "Discover Users", icon: Users, link: "/discover" },
  { name: "My Requests", icon: Send, link: "/requests" },
  { name: "Messages", icon: MessageCircle, link: "/messages" },
  { name: "Profile", icon: UserRound, link: "/profile" },
  { name: "Settings", icon: Settings, link: "/settings" },
];

// =====================================
// HELPER FUNCTIONS
// =====================================

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
}

function getInitials(name = "") {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U"
  );
}

function formatTime(date) {
  if (!date) return "";

  const messageDate = new Date(date);

  if (Number.isNaN(messageDate.getTime())) return "";

  return messageDate.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatChatTime(date) {
  if (!date) return "";

  const messageDate = new Date(date);

  if (Number.isNaN(messageDate.getTime())) return "";

  const difference = Date.now() - messageDate.getTime();

  if (difference < 60000) return "Just now";

  if (difference < 3600000) {
    return `${Math.floor(difference / 60000)}m ago`;
  }

  if (difference < 86400000) {
    return `${Math.floor(difference / 3600000)}h ago`;
  }

  return messageDate.toLocaleDateString();
}

// =====================================
// MAIN COMPONENT
// =====================================

function Messages() {
  const navigate = useNavigate();

  const currentUser = getStoredUser();

  const currentUserId = String(
    currentUser._id || currentUser.id || ""
  );

  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);

  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  const [error, setError] = useState("");

  // =====================================
  // GET AUTH TOKEN
  // =====================================

  const getToken = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return null;
    }

    return token;
  };

  // =====================================
  // FETCH ALL ACCEPTED CONVERSATIONS
  // =====================================

  const fetchConversations = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await fetch(
      `${API_BASE_URL}/api/messages/conversations`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          navigate("/login", { replace: true });
          return;
        }

        throw new Error(
          data.message || "Unable to load conversations"
        );
      }

      // Format conversations returned by backend
      const formattedChats = (data.conversations || [])
        .filter((item) => item.user)
        .map((item) => {
          const lastMessage = item.lastMessage;
          const userId = item.user._id || item.user.id;

          return {
            id: String(userId),
            name: item.user.fullName || "SkillBarter User",
            initials: getInitials(item.user.fullName),
            preview: lastMessage?.text || "Start a conversation",
            time: formatChatTime(lastMessage?.createdAt),
            unread: item.unread || 0,
            user: item.user,
          };
        });

      setChats(formattedChats);

      // Keep selected chat if it still exists.
      // Otherwise select the first available conversation.
      setActiveChat((previous) => {
        if (
          previous &&
          formattedChats.some((chat) => chat.id === previous)
        ) {
          return previous;
        }

        return formattedChats[0]?.id || null;
      });

      setError("");
    } catch (error) {
      console.error("Fetch conversations error:", error);
      setError(error.message || "Unable to load conversations");
    } finally {
      setLoadingChats(false);
    }
  }, [navigate]);

  // Load conversations when page opens
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // =====================================
  // FETCH MESSAGES WITH SELECTED USER
  // AUTO-REFRESH EVERY 3 SECONDS
  // =====================================

  useEffect(() => {
    if (!activeChat) {
      setMessages([]);
      setLoadingMessages(false);
      return;
    }

    let isCurrent = true;
    let isFirstLoad = true;
    let requestInProgress = false;

    const loadMessages = async () => {
      // Prevent overlapping requests if the server is slow.
      if (requestInProgress) return;
      requestInProgress = true;

      try {
        if (isFirstLoad) {
          setLoadingMessages(true);
          setError("");
        }

        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login", { replace: true });
          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/api/messages/${activeChat}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login", { replace: true });
            return;
          }

          throw new Error(data.message || "Unable to load messages");
        }

        if (isCurrent) {
          setMessages(Array.isArray(data.messages) ? data.messages : []);

          // Reset unread count for the currently selected conversation.
          setChats((previous) =>
            previous.map((chat) =>
              chat.id === activeChat ? { ...chat, unread: 0 } : chat
            )
          );
        }
      } catch (error) {
        console.error("Fetch messages error:", error);

        // Don't replace the chat with a polling error after initial load.
        if (isCurrent && isFirstLoad) {
          setError(error.message || "Unable to load messages");
        }
      } finally {
        requestInProgress = false;

        if (isCurrent && isFirstLoad) {
          setLoadingMessages(false);
          isFirstLoad = false;
        }
      }
    };

    // Fetch immediately when a conversation is selected.
    loadMessages();

    // Then check for new messages every 3 seconds.
    const intervalId = setInterval(loadMessages, 3000);

    return () => {
      isCurrent = false;
      clearInterval(intervalId);
    };
  }, [activeChat, navigate]);

  // =====================================
  // SEND MESSAGE
  // =====================================

  const sendMessage = async (event) => {
    event.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || !activeChat || sending) return;

    try {
      setSending(true);
      setError("");

      const token = getToken();

      if (!token) return;

      const response = await fetch(
        `${API_BASE_URL}/api/messages/${activeChat}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            text: trimmedMessage,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          navigate("/login", { replace: true });
          return;
        }

        throw new Error(
          data.message || "Unable to send message"
        );
      }

      // Add saved message to current chat
      setMessages((previous) => [
        ...previous,
        data.newMessage,
      ]);

      setMessage("");

      // Update conversation preview
      setChats((previous) =>
        previous.map((chat) =>
          chat.id === activeChat
            ? {
                ...chat,
                preview: data.newMessage.text,
                time: "Just now",
              }
            : chat
        )
      );

    } catch (error) {
      console.error("Send message error:", error);
      setError(error.message || "Unable to send message");
    } finally {
      setSending(false);
    }
  };

  // =====================================
  // SEARCH CONVERSATIONS
  // =====================================

  const filteredChats = chats.filter((chat) =>
    chat.name
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  const selectedChat = chats.find(
    (chat) => chat.id === activeChat
  );

  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  // =====================================
  // SELECT CONVERSATION
  // =====================================

  const handleSelectChat = (chatId) => {
    setActiveChat(chatId);
    setError("");
  };

  // =====================================
  // JSX
  // =====================================

  return (
    <div className="messages-container">

      {/* NAVBAR */}

      <nav className="messages-navbar">

        <div className="messages-brand">
          <div className="messages-logo">SB</div>
          <h3>SkillBarter</h3>
        </div>

        <div className="messages-nav-right">

          <NavLink to="/discover">Discover</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>

          <NavLink to="/messages" title="Messages">
            <MessageCircle size={20} />
          </NavLink>

          <NavLink to="/profile" className="messages-nav-user">
            {getInitials(currentUser.fullName)}
          </NavLink>

          <button
            type="button"
            className="messages-logout"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>
      </nav>

      {/* MAIN LAYOUT */}

      <div className="messages-layout">

        {/* SIDEBAR */}

        <aside className="messages-sidebar">

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                to={item.link}
                key={item.name}
                className={({ isActive }) =>
                  `messages-menu ${isActive ? "selected" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}

        </aside>

        {/* CONVERSATION LIST */}

        <section className="conversation-list">

          <div className="conversation-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search accepted users..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <button
              type="button"
              title="Refresh conversations"
              onClick={() => {
                setLoadingChats(true);
                fetchConversations();
              }}
              style={{
                border: "none",
                background: "transparent",
                color: "inherit",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
              }}
            >
              <RefreshCw size={16} />
            </button>
          </div>

          {loadingChats ? (

            <div className="messages-empty">
              <LoaderCircle
                className="messages-loader"
                size={28}
              />
              <p>Loading conversations...</p>
            </div>

          ) : error && chats.length === 0 ? (

            <div className="messages-empty">
              <MessageCircle size={30} />
              <h3>Unable to load conversations</h3>
              <p>{error}</p>

              <button
                type="button"
                onClick={() => {
                  setLoadingChats(true);
                  fetchConversations();
                }}
              >
                Try Again
              </button>
            </div>

          ) : filteredChats.length > 0 ? (

            filteredChats.map((chat) => (

              <div
                key={chat.id}
                className={`conversation-item ${
                  activeChat === chat.id
                    ? "conversation-active"
                    : ""
                }`}
                onClick={() => handleSelectChat(chat.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" ||
                    event.key === " "
                  ) {
                    handleSelectChat(chat.id);
                  }
                }}
              >

                <div className="conversation-avatar">
                  {chat.initials}
                </div>

                <div className="conversation-info">
                  <h4>{chat.name}</h4>
                  <p>{chat.preview}</p>
                </div>

                <div className="conversation-meta">
                  <small>{chat.time}</small>

                  {chat.unread > 0 && (
                    <span>{chat.unread}</span>
                  )}
                </div>

              </div>

            ))

          ) : (

            <div className="messages-empty">

              <MessageCircle size={30} />

              <h3>
                {search.trim()
                  ? "No matching users"
                  : "No accepted conversations yet"}
              </h3>

              <p>
                {search.trim()
                  ? "Try another name."
                  : "Users will appear here after you accept or someone accepts your skill exchange request."}
              </p>

              {!search.trim() && (
                <NavLink to="/discover">
                  Discover Users
                </NavLink>
              )}

            </div>

          )}

        </section>

        {/* CHAT WINDOW */}

        <main className="chat-window">

          {selectedChat ? (

            <>

              {/* CHAT HEADER */}

              <header className="chat-header">

                <div className="chat-header-avatar">
                  {selectedChat.initials}
                </div>

                <div>
                  <h3>{selectedChat.name}</h3>
                  <p>Accepted SkillBarter connection</p>
                </div>

                <button
                  type="button"
                  className="chat-more"
                  title="More options"
                >
                  <MoreVertical size={21} />
                </button>

              </header>

              {/* CHAT BODY */}

              <section className="chat-body">

                {error && (
                  <div className="messages-error">
                    {error}
                  </div>
                )}

                {loadingMessages ? (

                  <div className="messages-empty">
                    <LoaderCircle
                      className="messages-loader"
                      size={28}
                    />
                    <p>Loading messages...</p>
                  </div>

                ) : messages.length > 0 ? (

                  messages.map((msg) => {

                    const senderId = String(
                      msg.sender?._id || msg.sender || ""
                    );

                    const isMine = senderId === currentUserId;

                    return (
                      <div
                        key={msg._id}
                        className={`chat-message ${
                          isMine
                            ? "my-message"
                            : "their-message"
                        }`}
                      >

                        {!isMine && (
                          <div className="chat-small-avatar">
                            {selectedChat.initials}
                          </div>
                        )}

                        <div className="chat-message-content">

                          <div className="message-bubble">
                            {msg.text}
                          </div>

                          <small>
                            {formatTime(msg.createdAt)}
                          </small>

                        </div>

                        {isMine && (
                          <div className="chat-small-avatar my-avatar">
                            {getInitials(currentUser.fullName)}
                          </div>
                        )}

                      </div>
                    );
                  })

                ) : (

                  <div className="messages-empty">
                    <MessageCircle size={30} />
                    <h3>Start a conversation</h3>
                    <p>
                      Send your first message to {selectedChat.name}.
                    </p>
                  </div>

                )}

              </section>

              {/* MESSAGE INPUT */}

              <form
                className="chat-input-area"
                onSubmit={sendMessage}
              >

                <button
                  type="button"
                  className="chat-attach"
                  title="Attachments are not available yet"
                  disabled
                >
                  <Paperclip size={19} />
                </button>

                <input
                  type="text"
                  placeholder="Type a message..."
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  maxLength={2000}
                />

                <button
                  type="button"
                  className="chat-emoji"
                  title="Emoji picker is not available yet"
                  disabled
                >
                  <Smile size={19} />
                </button>

                <button
                  type="submit"
                  className="chat-send"
                  disabled={!message.trim() || sending}
                  title="Send message"
                >
                  {sending ? (
                    <LoaderCircle
                      size={19}
                      className="messages-loader"
                    />
                  ) : (
                    <SendHorizontal size={19} />
                  )}
                </button>

              </form>

            </>

          ) : (

            <div className="messages-empty chat-no-selection">
              <MessageCircle size={42} />

              <h3>Your messages</h3>

              <p>
                {search.trim()
                  ? "Select a matching accepted user to start chatting."
                  : "Select a conversation to view your messages."}
              </p>
            </div>

          )}

        </main>

      </div>

    </div>
  );
}

export default Messages;
