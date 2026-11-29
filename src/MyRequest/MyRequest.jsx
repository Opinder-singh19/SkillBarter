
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
  Check,
  X,
  Clock,
  CheckCircle2,
  LoaderCircle,
  LogOut,
} from "lucide-react";

import "./MyRequest.css";

// Sidebar menu
const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, link: "/dashboard" },
  { name: "Discover Users", icon: Users, link: "/discover" },
  { name: "My Requests", icon: Send, link: "/requests" },
  { name: "Messages", icon: MessageCircle, link: "/messages" },
  { name: "Profile", icon: UserRound, link: "/profile" },
  { name: "Settings", icon: Settings, link: "/settings" },
];

const tabs = ["Incoming", "Outgoing", "Accepted", "Completed"];

// Safely get logged-in user from localStorage
function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
}

// Generate user initials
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

// Format request date
function formatTime(date) {
  if (!date) return "";

  const difference = Date.now() - new Date(date).getTime();

  if (Number.isNaN(difference) || difference < 0) {
    return "";
  }

  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minutes ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hours ago`;

  const days = Math.floor(hours / 24);

  if (days < 30) return `${days} days ago`;

  return new Date(date).toLocaleDateString();
}

function MyRequest() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Incoming");

  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const currentUser = getStoredUser();

  // =====================================
  // FETCH REQUESTS FROM BACKEND
  // =====================================

  const fetchRequests = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await fetch(
       `${API_BASE_URL}/api/requests`,
        {
          method: "GET",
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

        throw new Error(data.message || "Unable to fetch requests");
      }

      setIncoming(data.incoming || []);
      setOutgoing(data.outgoing || []);
      setError("");

    } catch (error) {
      console.error("Fetch requests error:", error);
      setError(error.message || "Unable to load requests");

    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // =====================================
  // UPDATE REQUEST STATUS
  // =====================================

  const updateRequest = async (requestId, status) => {
    try {
      setUpdatingId(requestId);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await fetch(
    `${API_BASE_URL}/api/requests/${requestId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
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

        throw new Error(data.message || "Unable to update request");
      }

      setSuccess(data.message || `Request ${status.toLowerCase()} successfully`);

      // Refresh requests after updating
      await fetchRequests();

    } catch (error) {
      console.error("Update request error:", error);
      setError(error.message || "Unable to update request");

    } finally {
      setUpdatingId(null);
    }
  };

  // =====================================
  // ACCEPTED AND COMPLETED REQUESTS
  // =====================================

  const allRequests = [...incoming, ...outgoing];

  const acceptedRequests = allRequests.filter(
    (request) => request.status === "Accepted"
  );

  const completedRequests = allRequests.filter(
    (request) => request.status === "Completed"
  );

  // =====================================
  // TAB COUNTS
  // =====================================

  const counts = {
    Incoming: incoming.filter(
      (request) => request.status === "Pending"
    ).length,

    Outgoing: outgoing.length,

    Accepted: acceptedRequests.length,

    Completed: completedRequests.length,
  };

  // =====================================
  // SELECT REQUESTS FOR ACTIVE TAB
  // =====================================

  let visibleRequests = [];

  if (activeTab === "Incoming") {
    visibleRequests = incoming.filter(
      (request) => request.status === "Pending"
    );
  } else if (activeTab === "Outgoing") {
    visibleRequests = outgoing;
  } else if (activeTab === "Accepted") {
    visibleRequests = acceptedRequests;
  } else if (activeTab === "Completed") {
    visibleRequests = completedRequests;
  }

  // =====================================
  // GET THE OTHER PERSON'S INFORMATION
  // =====================================

  const getOtherPerson = (request) => {
    const currentUserId = String(
      currentUser._id || currentUser.id || ""
    );

    const senderId = String(
      request.sender?._id || request.sender || ""
    );

    const receiverId = String(
      request.receiver?._id || request.receiver || ""
    );

    // Incoming: sender is the other person
    if (activeTab === "Incoming") {
      return request.sender;
    }

    // Outgoing: receiver is the other person
    if (activeTab === "Outgoing") {
      return request.receiver;
    }

    // Accepted and Completed: compare user IDs
    if (currentUserId && senderId === currentUserId) {
      return request.receiver;
    }

    if (currentUserId && receiverId === currentUserId) {
      return request.sender;
    }

    return null;
  };

  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  // =====================================
  // JSX
  // =====================================

  return (
    <div className="request-container">

      {/* Navbar */}
      <nav className="request-navbar">

        <div className="request-brand">
          <div className="request-logo">SB</div>
          <h3>SkillBarter</h3>
        </div>

        <div className="request-nav-right">

          <NavLink to="/discover">Discover</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>

          <NavLink to="/messages" title="Messages">
            <MessageCircle size={20} />
          </NavLink>

          <NavLink to="/profile" className="request-user">
            {getInitials(currentUser.fullName)}
          </NavLink>

          <button
            type="button"
            className="request-logout"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            Logout
          </button>

        </div>
      </nav>

      <div className="request-layout">

        {/* Sidebar */}
        <aside className="request-sidebar">

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                to={item.link}
                key={item.name}
                className={({ isActive }) =>
                  `request-menu ${isActive ? "selected" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}

        </aside>

        {/* Main Content */}
        <main className="request-main">

          <div className="request-heading">
            <h1>My Requests</h1>
            <p>Manage your skill swap requests</p>
          </div>

          <section className="request-panel">

            {/* Tabs */}
            <div className="request-tabs">

              {tabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={activeTab === tab ? "tab-active" : ""}
                  onClick={() => {
                    setActiveTab(tab);
                    setError("");
                    setSuccess("");
                  }}
                >
                  {tab}
                  <span>{counts[tab]}</span>
                </button>
              ))}

            </div>

            <div className="request-list">

              {/* Error Message */}
              {error && (
                <div className="request-alert error">
                  {error}
                </div>
              )}

              {/* Success Message */}
              {success && (
                <div className="request-alert success">
                  {success}
                </div>
              )}

              {/* Loading */}
              {loading ? (

                <div className="request-empty">
                  <LoaderCircle
                    className="request-loader"
                    size={32}
                  />
                  <h3>Loading requests...</h3>
                </div>

              ) : visibleRequests.length > 0 ? (

                visibleRequests.map((request) => {
                  const person = getOtherPerson(request);

                  const isIncoming = activeTab === "Incoming";
                  const isUpdating = updatingId === request._id;

                  return (

                    <div
                      className="request-card"
                      key={request._id}
                    >

                      {/* User Avatar */}
                      <div className="request-avatar">
                        {getInitials(person?.fullName)}
                      </div>

                      <div className="request-card-content">

                        {/* User Information */}
                        <div className="request-person">
                          <h3>
                            {person?.fullName || "SkillBarter User"}
                          </h3>

                          <p>
                            {formatTime(request.createdAt)}
                          </p>
                        </div>

                        {/* Request Status */}
                        <span
                          className={`request-status ${request.status?.toLowerCase()}`}
                        >

                          {request.status === "Pending" && (
                            <Clock size={14} />
                          )}

                          {request.status === "Accepted" && (
                            <CheckCircle2 size={14} />
                          )}

                          {request.status === "Completed" && (
                            <Check size={14} />
                          )}

                          {request.status}

                        </span>

                        {/* Skills */}
                        <div className="request-skills">
                          <span>{request.offeredSkill}</span>
                          <b>↔</b>
                          <span>{request.wantedSkill}</span>
                        </div>

                        {/* Message */}
                        <p className="request-message">
                          {request.message || "No message added."}
                        </p>

                        {/* Incoming Request Actions */}
                        {isIncoming && request.status === "Pending" && (

                          <div className="request-actions">

                            <button
                              type="button"
                              className="accept-btn"
                              disabled={isUpdating}
                              onClick={() =>
                                updateRequest(request._id, "Accepted")
                              }
                            >
                              <Check size={15} />
                              {isUpdating ? "Please wait..." : "Accept"}
                            </button>

                            <button
                              type="button"
                              className="decline-btn"
                              disabled={isUpdating}
                              onClick={() =>
                                updateRequest(request._id, "Declined")
                              }
                            >
                              <X size={15} />
                              {isUpdating ? "Please wait..." : "Decline"}
                            </button>

                          </div>
                        )}

                        {/* Complete Accepted Request */}
                        {request.status === "Accepted" && (

                          <div className="request-actions">

                            <button
                              type="button"
                              className="accept-btn"
                              disabled={isUpdating}
                              onClick={() =>
                                updateRequest(request._id, "Completed")
                              }
                            >
                              <CheckCircle2 size={15} />
                              {isUpdating
                                ? "Please wait..."
                                : "Mark Completed"}
                            </button>

                          </div>
                        )}

                        {/* Outgoing Pending Request */}
                        {!isIncoming && activeTab === "Outgoing" &&
                          request.status === "Pending" && (

                            <p className="request-waiting">
                              Waiting for the other user to respond.
                            </p>
                          )}

                      </div>
                    </div>
                  );
                })

              ) : (

                /* Empty State */
                <div className="request-empty">

                  <Send size={35} />

                  <h3>
                    No {activeTab.toLowerCase()} requests
                  </h3>

                  <p>
                    {activeTab === "Incoming"
                      ? "When someone sends you a skill exchange request, it will appear here."
                      : activeTab === "Outgoing"
                      ? "Requests you send to other users will appear here."
                      : `Your ${activeTab.toLowerCase()} requests will appear here.`}
                  </p>

                  {activeTab === "Outgoing" && (
                    <NavLink to="/discover">
                      Discover Users
                    </NavLink>
                  )}

                </div>

              )}

            </div>
          </section>

        </main>
      </div>
    </div>
  );
}

export default MyRequest;
