
import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import API_BASE_URL from "../api";

import {
  Search,
  MapPin,
  Send,
  Bell,
  MessageCircle,
  LayoutDashboard,
  Users,
  UserRound,
  Settings,
  X,
  LoaderCircle,
} from "lucide-react";

import "./Discover.css";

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

function normalizeSkills(skills) {
  if (!Array.isArray(skills)) return [];

  return skills
    .filter((skill) => typeof skill === "string")
    .map((skill) => skill.trim())
    .filter(Boolean);
}

// =====================================
// MAIN COMPONENT
// =====================================

function Discover() {
  const navigate = useNavigate();

  // Users and current user
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  // Search and filters
  const [search, setSearch] = useState("");
  const [skillFilter, setSkillFilter] = useState("All Skills");

  // Selected profile
  const [selectedUser, setSelectedUser] = useState(null);

  // Request form
  const [offeredSkill, setOfferedSkill] = useState("");
  const [wantedSkill, setWantedSkill] = useState("");
  const [requestText, setRequestText] = useState("");

  // Loading and errors
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Request feedback
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestMessage, setRequestMessage] = useState("");
  const [requestSuccess, setRequestSuccess] = useState(false);

  // =====================================
  // FETCH USERS AND CURRENT USER
  // =====================================

  useEffect(() => {
    let active = true;

    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login", { replace: true });
          return;
        }

        // Load logged-in user
        const storedUser = JSON.parse(
          localStorage.getItem("user") || "null"
        );

        if (active) {
          setCurrentUser(storedUser);
        }

        // Fetch all users
        const response = await fetch(
          `${API_BASE_URL}/api/users`,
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
            data.message || "Unable to fetch users."
          );
        }

        if (active) {
          setUsers(Array.isArray(data.users) ? data.users : []);
        }
      } catch (error) {
        console.error("Discover error:", error);

        if (active) {
          setError(error.message || "Unable to load users.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchUsers();

    return () => {
      active = false;
    };
  }, [navigate]);

  // =====================================
  // CURRENT USER ID
  // =====================================

  const currentUserId =
    currentUser?._id || currentUser?.id || "";

  // =====================================
  // CURRENT USER SKILLS
  // =====================================

  const currentUserSkills = normalizeSkills(
    currentUser?.skillsOffered
  );

  // =====================================
  // GET ALL UNIQUE OFFERED SKILLS
  // =====================================

  const allSkills = [
    ...new Set(
      users.flatMap((user) =>
        normalizeSkills(user.skillsOffered)
      )
    ),
  ].sort();

  // =====================================
  // SEARCH AND FILTER USERS
  // =====================================

  const filteredUsers = users.filter((user) => {
    const userId = user._id || user.id;

    // Hide logged-in user's own profile
    if (
      currentUserId &&
      String(userId) === String(currentUserId)
    ) {
      return false;
    }

    const searchText = search.toLowerCase().trim();

    const offered = normalizeSkills(user.skillsOffered);
    const wanted = normalizeSkills(user.skillsWanted);

    const matchesSearch =
      (user.fullName || "").toLowerCase().includes(searchText) ||
      (user.location || "").toLowerCase().includes(searchText) ||
      (user.bio || "").toLowerCase().includes(searchText) ||
      offered.some((skill) =>
        skill.toLowerCase().includes(searchText)
      ) ||
      wanted.some((skill) =>
        skill.toLowerCase().includes(searchText)
      );

    const matchesSkill =
      skillFilter === "All Skills" ||
      offered.includes(skillFilter);

    return matchesSearch && matchesSkill;
  });

  // =====================================
  // OPEN USER PROFILE
  // =====================================

  const handleOpenProfile = (user) => {
    setSelectedUser(user);

    setOfferedSkill("");
    setWantedSkill("");
    setRequestText("");

    setRequestMessage("");
    setRequestSuccess(false);
  };

  // =====================================
  // CLOSE USER PROFILE
  // =====================================

  const handleCloseProfile = () => {
    if (requestLoading) return;

    setSelectedUser(null);

    setOfferedSkill("");
    setWantedSkill("");
    setRequestText("");

    setRequestMessage("");
    setRequestSuccess(false);
  };

  // =====================================
  // SEND EXCHANGE REQUEST
  // =====================================

  const handleSendRequest = async (e) => {
    e.preventDefault();

    if (!selectedUser) return;

    if (!offeredSkill || !wantedSkill) {
      setRequestMessage("Please select both skills.");
      setRequestSuccess(false);
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    // Support both MongoDB _id and id
    const receiverId = selectedUser._id || selectedUser.id;

    if (!receiverId) {
      setRequestMessage("Unable to identify the selected user.");
      setRequestSuccess(false);
      return;
    }

    setRequestLoading(true);
    setRequestMessage("");
    setRequestSuccess(false);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/requests`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          // IMPORTANT:
          // Backend requestController expects receiverId
          body: JSON.stringify({
            receiverId,
            offeredSkill,
            wantedSkill,
            message: requestText.trim(),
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
          data.message || "Unable to send exchange request."
        );
      }

      setRequestSuccess(true);
      setRequestMessage(
        data.message || "Exchange request sent successfully!"
      );

      setOfferedSkill("");
      setWantedSkill("");
      setRequestText("");
    } catch (error) {
      console.error("Send request error:", error);

      setRequestSuccess(false);
      setRequestMessage(
        error.message || "Something went wrong."
      );
    } finally {
      setRequestLoading(false);
    }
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
  // CURRENT USER INITIALS
  // =====================================

  const initials = getInitials(currentUser?.fullName);

  // =====================================
  // SELECTED USER SKILLS
  // =====================================

  const selectedUserSkills = normalizeSkills(
    selectedUser?.skillsOffered
  );

  // =====================================
  // JSX
  // =====================================

  return (
    <div className="discover-container">

      {/* NAVBAR */}

      <nav className="discover-navbar">

        <div className="discover-brand">
          <div className="brand-logo">SB</div>
          <h3>SkillBarter</h3>
        </div>

        <div className="discover-nav-right">

          <NavLink to="/discover">Discover</NavLink>

          <NavLink to="/dashboard">Dashboard</NavLink>

          <NavLink to="/messages" title="Messages">
            <MessageCircle size={20} />
          </NavLink>

          <button
            type="button"
            className="discover-icon-button"
            title="Notifications"
          >
            <Bell size={20} />
          </button>

          <NavLink
            to="/profile"
            className="nav-user"
            title="My Profile"
          >
            {initials}
          </NavLink>

          <button
            type="button"
            className="discover-logout"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>
      </nav>

      {/* MAIN LAYOUT */}

      <div className="discover-layout">

        {/* SIDEBAR */}

        <aside className="discover-sidebar">

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                to={item.link}
                key={item.name}
                className={({ isActive }) =>
                  `discover-menu ${isActive ? "selected" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}

        </aside>

        {/* MAIN CONTENT */}

        <main className="discover-main">

          <div className="discover-heading">
            <h1>Discover Users</h1>

            <p>
              Find talented individuals to exchange skills with.
            </p>
          </div>

          {/* SEARCH AND FILTERS */}

          <section className="discover-filter-box">

            <div className="discover-filter-row">

              <div className="discover-search">

                <Search size={19} />

                <input
                  type="text"
                  placeholder="Search by name, location or skill..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

              </div>

              <select
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
              >
                <option value="All Skills">All Skills</option>

                {allSkills.map((skill) => (
                  <option key={skill} value={skill}>
                    {skill}
                  </option>
                ))}

              </select>

            </div>

            <div className="discover-results-count">
              {loading
                ? "Loading users..."
                : `${filteredUsers.length} user(s) found`}
            </div>

          </section>

          {/* USER CARDS */}

          <section className="discover-user-grid">

            {loading ? (

              <div className="discover-message">

                <LoaderCircle
                  className="loading-icon"
                  size={30}
                />

                <p>Finding people for you...</p>

              </div>

            ) : error ? (

              <div className="no-users">

                <h3>Unable to load users</h3>

                <p>{error}</p>

                <button
                  type="button"
                  onClick={() => window.location.reload()}
                >
                  Try Again
                </button>

              </div>

            ) : filteredUsers.length > 0 ? (

              filteredUsers.map((user) => (

                <div
                  className="discover-user-card"
                  key={user._id || user.id}
                >

                  <div className="user-card-cover">

                    <span className="availability">
                      SkillBarter Member
                    </span>

                  </div>

                  <div className="discover-avatar">
                    {getInitials(user.fullName)}
                  </div>

                  <div className="discover-user-info">

                    <h3>{user.fullName}</h3>

                    <p className="user-location">
                      <MapPin size={14} />
                      {user.location || "Location not added"}
                    </p>

                    {/* OFFERED SKILLS */}

                    <div className="user-skills">

                      <h4>Skills Offered</h4>

                      <div className="skill-tags offered-tags">

                        {normalizeSkills(user.skillsOffered).length > 0 ? (

                          normalizeSkills(user.skillsOffered).map(
                            (skill) => (
                              <span key={skill}>{skill}</span>
                            )
                          )

                        ) : (

                          <small>No skills added yet</small>

                        )}

                      </div>

                    </div>

                    {/* WANTED SKILLS */}

                    <div className="user-skills">

                      <h4>Skills Wanted</h4>

                      <div className="skill-tags wanted-tags">

                        {normalizeSkills(user.skillsWanted).length > 0 ? (

                          normalizeSkills(user.skillsWanted).map(
                            (skill) => (
                              <span key={skill}>{skill}</span>
                            )
                          )

                        ) : (

                          <small>No skills added yet</small>

                        )}

                      </div>

                    </div>

                    {/* VIEW PROFILE BUTTON */}

                    <button
                      type="button"
                      className="view-profile-btn"
                      onClick={() => handleOpenProfile(user)}
                    >
                      <UserRound size={15} />
                      View Profile & Connect
                    </button>

                  </div>

                </div>

              ))

            ) : (

              <div className="no-users">

                <Users size={35} />

                <h3>No users found</h3>

                <p>Try another name or skill.</p>

              </div>

            )}

          </section>

        </main>

      </div>

      {/* USER PROFILE MODAL */}

      {selectedUser && (

        <div
          className="discover-modal-overlay"
          onClick={handleCloseProfile}
        >

          <div
            className="discover-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* CLOSE BUTTON */}

            <button
              type="button"
              className="modal-close"
              onClick={handleCloseProfile}
              disabled={requestLoading}
            >
              <X size={20} />
            </button>

            {/* USER AVATAR */}

            <div className="modal-avatar">
              {getInitials(selectedUser.fullName)}
            </div>

            <h2>{selectedUser.fullName}</h2>

            <p className="modal-location">
              <MapPin size={15} />
              {selectedUser.location || "Location not added"}
            </p>

            {/* ABOUT */}

            <div className="modal-bio">

              <h4>About</h4>

              <p>
                {selectedUser.bio || "No bio added yet."}
              </p>

            </div>

            {/* OFFERED SKILLS */}

            <div className="modal-bio">

              <h4>Skills Offered</h4>

              <div className="skill-tags offered-tags">

                {selectedUserSkills.length > 0 ? (

                  selectedUserSkills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))

                ) : (

                  <small>No skills added yet</small>

                )}

              </div>

            </div>

            {/* WANTED SKILLS */}

            <div className="modal-bio">

              <h4>Skills Wanted</h4>

              <div className="skill-tags wanted-tags">

                {normalizeSkills(selectedUser.skillsWanted).length > 0 ? (

                  normalizeSkills(selectedUser.skillsWanted).map(
                    (skill) => (
                      <span key={skill}>{skill}</span>
                    )
                  )

                ) : (

                  <small>No skills added yet</small>

                )}

              </div>

            </div>

            {/* EXCHANGE REQUEST FORM */}

            <div className="connect-section">

              <h3>Connect with {selectedUser.fullName}</h3>

              <p>
                Send a skill exchange request to start learning together.
              </p>

              <form onSubmit={handleSendRequest}>

                {/* YOUR OFFERED SKILL */}

                <label htmlFor="offeredSkill">
                  What skill can you offer?
                </label>

                <select
                  id="offeredSkill"
                  value={offeredSkill}
                  onChange={(e) => setOfferedSkill(e.target.value)}
                  required
                  disabled={
                    requestLoading || currentUserSkills.length === 0
                  }
                >

                  <option value="">Select your skill</option>

                  {currentUserSkills.map((skill) => (
                    <option key={skill} value={skill}>
                      {skill}
                    </option>
                  ))}

                </select>

                {/* SKILL YOU WANT TO LEARN */}

                <label htmlFor="wantedSkill">
                  What skill do you want to learn?
                </label>

                <select
                  id="wantedSkill"
                  value={wantedSkill}
                  onChange={(e) => setWantedSkill(e.target.value)}
                  required
                  disabled={
                    requestLoading || selectedUserSkills.length === 0
                  }
                >

                  <option value="">Select their skill</option>

                  {selectedUserSkills.map((skill) => (
                    <option key={skill} value={skill}>
                      {skill}
                    </option>
                  ))}

                </select>

                {/* PERSONAL MESSAGE */}

                <label htmlFor="requestText">
                  Personal Message (Optional)
                </label>

                <textarea
                  id="requestText"
                  value={requestText}
                  onChange={(e) => setRequestText(e.target.value)}
                  placeholder="Hi! I can teach you my skill and would love to learn yours..."
                  maxLength={500}
                  rows={3}
                  disabled={requestLoading}
                />

                {/* SUCCESS / ERROR MESSAGE */}

                {requestMessage && (

                  <p
                    className={
                      requestSuccess
                        ? "request-feedback success"
                        : "request-feedback error"
                    }
                  >
                    {requestMessage}
                  </p>

                )}

                {/* SEND REQUEST BUTTON */}

                <button
                  type="submit"
                  className="connect-submit-btn"
                  disabled={
                    requestLoading ||
                    !offeredSkill ||
                    !wantedSkill ||
                    currentUserSkills.length === 0 ||
                    selectedUserSkills.length === 0
                  }
                >

                  {requestLoading ? (
                    <LoaderCircle size={17} className="loading-icon" />
                  ) : (
                    <Send size={17} />
                  )}

                  {requestLoading
                    ? "Sending..."
                    : "Send Exchange Request"}

                </button>

                {/* HELPFUL MESSAGES */}

                {currentUserSkills.length === 0 && (

                  <p className="connect-hint">
                    Add skills to your Profile before sending a request.
                  </p>

                )}

                {selectedUserSkills.length === 0 && (

                  <p className="connect-hint">
                    This user has not added any offered skills yet.
                  </p>

                )}

              </form>

            </div>

            {/* CLOSE PROFILE */}

            <button
              type="button"
              className="view-profile-btn"
              onClick={handleCloseProfile}
              disabled={requestLoading}
            >
              Close Profile
            </button>

          </div>

        </div>

      )}

    </div>
  );
}

export default Discover;
