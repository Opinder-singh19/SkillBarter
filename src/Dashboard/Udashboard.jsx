
import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import API_BASE_URL from "../api";

import "./Udash.css";
import logo from "../assets/logo.png";

import {
  MessageCircle,
  Bell,
  UserRound,
  Users,
  Settings,
  LayoutDashboard,
  Send,
  CheckCircle2,
  Clock3,
  TrendingUp,
  ArrowUpRight,
  LogOut,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { name: "Discover Users", icon: Users, path: "/discover" },
  { name: "My Requests", icon: Send, path: "/requests" },
  { name: "Messages", icon: MessageCircle, path: "/messages" },
  { name: "Profile", icon: UserRound, path: "/profile" },
  { name: "Settings", icon: Settings, path: "/settings" },
];

const initialStats = {
  totalRequests: 0,
  acceptedRequests: 0,
  pendingRequests: 0,
  completedRequests: 0,
};

const formatDate = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(initialStats);
  const [recentActivity, setRecentActivity] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // FETCH USER AND DASHBOARD DATA
  // =====================================

  useEffect(() => {
    let active = true;

    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login", { replace: true });
          return;
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        // Fetch logged-in user and dashboard statistics
        const [userResponse, statsResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/auth/me`, {
            method: "GET",
            headers,
          }),

         fetch(`${API_BASE_URL}/api/requests/dashboard/stats`, {
            method: "GET",
            headers,
            cache: "no-store",
          }),
        ]);

        const userData = await userResponse.json();
        const statsData = await statsResponse.json();

        // Handle invalid login
        if (userResponse.status === 401 || userResponse.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          navigate("/login", { replace: true });
          return;
        }

        if (!userResponse.ok) {
          throw new Error(
            userData.message || "Unable to load user information"
          );
        }

        if (!statsResponse.ok) {
          throw new Error(
            statsData.message || "Unable to load dashboard statistics"
          );
        }

        if (!active) return;

        // Update user
        setUser(userData.user);
        localStorage.setItem("user", JSON.stringify(userData.user));

        // Update dashboard statistics
        setStats({
          totalRequests: statsData.stats?.totalRequests ?? 0,
          acceptedRequests: statsData.stats?.acceptedRequests ?? 0,
          pendingRequests: statsData.stats?.pendingRequests ?? 0,
          completedRequests: statsData.stats?.completedRequests ?? 0,
        });

        // Update recent activity
        setRecentActivity(statsData.recentActivity || []);

      } catch (error) {
        console.error("Dashboard error:", error);

        if (active) {
          setError(
            error.message ||
              "Unable to load your dashboard. Please check your backend connection."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      active = false;
    };
  }, [navigate]);

  // =====================================
  // USER INITIALS
  // =====================================

  const initials = user?.fullName
    ? user.fullName
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  // =====================================
  // STATISTICS CARDS
  // =====================================

  const statsCards = [
    {
      title: "Total Swap Requests",
      value: stats.totalRequests,
      icon: Send,
      color: "blue",
    },
    {
      title: "Accepted Swaps",
      value: stats.acceptedRequests,
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: "Pending Requests",
      value: stats.pendingRequests,
      icon: Clock3,
      color: "orange",
    },
    {
      title: "Completed Swaps",
      value: stats.completedRequests,
      icon: TrendingUp,
      color: "pink",
    },
  ];

  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  // =====================================
  // LOADING AND ERROR
  // =====================================

  if (loading) {
    return <p className="dashboard-message">Loading dashboard...</p>;
  }

  if (error) {
    return <p className="dashboard-message">{error}</p>;
  }

  if (!user) {
    return <p className="dashboard-message">User not found.</p>;
  }

  // =====================================
  // MAIN DASHBOARD
  // =====================================

  return (
    <div className="Dash-container">

      {/* Top Navbar */}
      <nav className="dash-nav">

        <div className="dash-icon-head">
          <img
            className="dash-Logo"
            src={logo}
            alt="SkillBarter Logo"
          />

          <h3>SkillBarter</h3>
        </div>

        <div className="dash-icon">

          <NavLink to="/discover">
            Discover
          </NavLink>

          <NavLink to="/dashboard">
            Dashboard
          </NavLink>

          <NavLink to="/messages" className="nav-notification">
            <MessageCircle size={21} />
          </NavLink>

          <div className="nav-notification">
            <Bell size={21} />
          </div>

          <NavLink to="/profile" className="user-dash">
            {initials}
          </NavLink>

          <button
            type="button"
            className="dashboard-logout"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut size={19} />
          </button>

        </div>
      </nav>

      <div className="wrapper">

        {/* Sidebar */}
        <aside className="verticle-nav">

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `vert-ichead ${isActive ? "active" : ""}`
                }
              >
                <Icon size={20} />
                <p>{item.name}</p>
              </NavLink>
            );
          })}

        </aside>

        {/* Main Dashboard */}
        <main className="Dash-content">

          {/* Page Heading */}
          <div className="page-heading">
            <h1>Welcome, {user.fullName}!</h1>

            <p>
              Here's your skill exchange overview. Keep learning and sharing
              your skills!
            </p>
          </div>

          {/* Statistics Cards */}
          <section className="stats-grid">

            {statsCards.map((item) => {
              const Icon = item.icon;

              return (
                <div className="stat-card" key={item.title}>

                  <div className="stat-top">

                    <div className={`stat-icon ${item.color}`}>
                      <Icon size={22} />
                    </div>

                    <span className="stat-change">
                      <ArrowUpRight size={15} />
                    </span>

                  </div>

                  <h2>{item.value}</h2>

                  <p>{item.title}</p>

                </div>
              );
            })}

          </section>

          {/* Recent Activity */}
          <section className="activity-card">

            <div className="activity-heading">
              <h3>Recent Activity</h3>

              <NavLink to="/requests">
                View All
              </NavLink>
            </div>

            {recentActivity.length === 0 ? (

              <div className="activity-empty">
                <Clock3 size={30} />

                <h4>No recent activity yet</h4>

                <p>
                  Your skill exchange requests and activities will appear here.
                </p>

                <NavLink to="/discover">
                  Discover Users
                </NavLink>
              </div>

            ) : (

              <div className="activity-list">

                {recentActivity.map((request) => {
                  const senderId = request.sender?._id?.toString();
                  const currentUserId = user._id?.toString();

                  const isSentByMe = senderId === currentUserId;

                  const otherUser = isSentByMe
                    ? request.receiver
                    : request.sender;

                  const otherUserName =
                    otherUser?.fullName || "Unknown User";

                  return (
                    <div
                      className="activity-item"
                      key={request._id}
                    >

                      <div className="activity-item-icon">
                        <Send size={19} />
                      </div>

                      <div className="activity-item-info">

                        <h4>
                          {isSentByMe
                            ? `You sent a request to ${otherUserName}`
                            : `${otherUserName} sent you a request`}
                        </h4>

                        <p>
                          {request.offeredSkill} ↔ {request.wantedSkill}
                        </p>

                        <span>
                          {formatDate(request.createdAt)}
                        </span>

                      </div>

                      <span
                        className={`activity-status ${(
                          request.status || "Pending"
                        ).toLowerCase()}`}
                      >
                        {request.status}
                      </span>

                    </div>
                  );
                })}

              </div>

            )}

          </section>

          {/* Bottom Cards */}
          <section className="promo-grid">

            <div className="promo-card find-card">

              <h3>Find New Skills</h3>

              <p>
                Discover talented individuals and expand your knowledge.
              </p>

              <NavLink to="/discover">
                Browse Users
              </NavLink>

            </div>

            <div className="promo-card share-card">

              <h3>Share Your Expertise</h3>

              <p>
                Help others learn while gaining new skills yourself.
              </p>

              <NavLink to="/profile">
                Update Profile
              </NavLink>

            </div>

          </section>

        </main>
      </div>
    </div>
  );
}

export default Dashboard;
