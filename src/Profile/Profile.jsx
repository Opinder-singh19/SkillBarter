
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../api";

import {
  LayoutDashboard,
  Users,
  Send,
  MessageCircle,
  UserRound,
  Settings,
  MapPin,
  CalendarDays,
  Award,
  TrendingUp,
  Star,
  Edit3,
  LogOut,
  Save,
  X,
} from "lucide-react";

import "./Profile.css";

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

const getInitials = (name = "") => {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U"
  );
};

const formatSkills = (skills) => {
  return Array.isArray(skills) ? skills.join(", ") : "";
};

const parseSkills = (skills) => {
  return skills
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);
};

// =====================================
// MAIN PROFILE COMPONENT
// =====================================

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editing, setEditing] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    location: "",
    bio: "",
    skillsOffered: "",
    skillsWanted: "",
  });

  // =====================================
  // LOAD PROFILE
  // =====================================

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login", { replace: true });
          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/api/auth/me`,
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
            data.message || "Unable to load profile"
          );
        }

        const currentUser = data.user;

        setUser(currentUser);

        setFormData({
          fullName: currentUser.fullName || "",
          location: currentUser.location || "",
          bio: currentUser.bio || "",
          skillsOffered: formatSkills(
            currentUser.skillsOffered
          ),
          skillsWanted: formatSkills(
            currentUser.skillsWanted
          ),
        });

        // Keep stored user information up to date
        localStorage.setItem(
          "user",
          JSON.stringify(currentUser)
        );
      } catch (error) {
        console.error("Profile error:", error);
        setError(
          error.message || "Unable to load your profile"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  // =====================================
  // HANDLE INPUT CHANGES
  // =====================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================
  // EDIT PROFILE
  // =====================================

  const handleEdit = () => {
    setSuccess("");
    setError("");

    setFormData({
      fullName: user.fullName || "",
      location: user.location || "",
      bio: user.bio || "",
      skillsOffered: formatSkills(user.skillsOffered),
      skillsWanted: formatSkills(user.skillsWanted),
    });

    setEditing(true);
  };

  // =====================================
  // CANCEL EDITING
  // =====================================

  const handleCancel = () => {
    setFormData({
      fullName: user.fullName || "",
      location: user.location || "",
      bio: user.bio || "",
      skillsOffered: formatSkills(user.skillsOffered),
      skillsWanted: formatSkills(user.skillsWanted),
    });

    setEditing(false);
    setError("");
    setSuccess("");
  };

  // =====================================
  // SAVE PROFILE TO MONGODB
  // =====================================

  const handleSave = async (event) => {
    event.preventDefault();

    if (!formData.fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const updatedData = {
        fullName: formData.fullName.trim(),
        location: formData.location.trim(),
        bio: formData.bio.trim(),
        skillsOffered: parseSkills(formData.skillsOffered),
        skillsWanted: parseSkills(formData.skillsWanted),
      };

      const response = await fetch(
        `${API_BASE_URL}/api/auth/me`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updatedData),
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
          data.message || "Unable to update profile"
        );
      }

      // Update profile from actual backend response
      setUser(data.user);

      // Update localStorage
      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      // Update form values
      setFormData({
        fullName: data.user.fullName || "",
        location: data.user.location || "",
        bio: data.user.bio || "",
        skillsOffered: formatSkills(
          data.user.skillsOffered
        ),
        skillsWanted: formatSkills(
          data.user.skillsWanted
        ),
      });

      setEditing(false);
      setSuccess("Your profile was updated successfully!");

    } catch (error) {
      console.error("Save profile error:", error);
      setError(
        error.message || "Unable to save your profile"
      );
    } finally {
      setSaving(false);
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
  // INITIALS
  // =====================================

  const initials = getInitials(user?.fullName);

  // =====================================
  // LOADING AND ERROR STATES
  // =====================================

  if (loading) {
    return (
      <div className="profile-status">
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-status">
        <p>{error || "User profile not found."}</p>
        <button onClick={() => navigate("/login")}>
          Go to Login
        </button>
      </div>
    );
  }

  // =====================================
  // MAIN JSX
  // =====================================

  return (
    <div className="profile-container">

      {/* NAVBAR */}

      <nav className="profile-navbar">

        <div className="profile-brand">
          <div className="profile-logo">SB</div>
          <h3>SkillBarter</h3>
        </div>

        <div className="profile-nav-right">

          <Link to="/discover">Discover</Link>
          <Link to="/dashboard">Dashboard</Link>

          <Link to="/messages">
            <MessageCircle size={20} />
          </Link>

          <div className="profile-nav-user">
            {initials}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="profile-logout"
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>

      </nav>

      <div className="profile-layout">

        {/* SIDEBAR */}

        <aside className="profile-sidebar">

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                to={item.link}
                key={item.name}
                className={`profile-menu ${
                  item.name === "Profile" ? "selected" : ""
                }`}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </Link>
            );
          })}

        </aside>

        {/* MAIN PROFILE */}

        <main className="profile-main">

          {/* NOTIFICATIONS */}

          {error && (
            <div className="profile-alert profile-error">
              {error}
            </div>
          )}

          {success && (
            <div className="profile-alert profile-success">
              {success}
            </div>
          )}

          {/* PROFILE HEADER CARD */}

          <section className="profile-header-card">

            <div className="profile-cover"></div>

            <div className="profile-avatar">
              {initials}
            </div>

            <div className="profile-edit-area">

              {!editing ? (

                <button
                  type="button"
                  onClick={handleEdit}
                >
                  <Edit3 size={14} />
                  Edit Profile
                </button>

              ) : (

                <>
                  <button
                    type="button"
                    className="profile-cancel-button"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    <X size={14} />
                    Cancel
                  </button>

                  <button
                    type="submit"
                    form="profile-edit-form"
                    disabled={saving}
                  >
                    <Save size={14} />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </>

              )}

            </div>

            <div className="profile-information">

              {editing ? (

                <form
                  id="profile-edit-form"
                  className="profile-edit-fields"
                  onSubmit={handleSave}
                >

                  <label>
                    Full Name
                    <input
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Your full name"
                      maxLength={80}
                      required
                    />
                  </label>

                  <label>
                    Location
                    <input
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="Your location"
                      maxLength={100}
                    />
                  </label>

                  <label>
                    Bio
                    <textarea
                      name="bio"
                      value={formData.bio}
                      onChange={handleChange}
                      placeholder="Tell others about yourself..."
                      maxLength={500}
                    />
                  </label>

                  <label>
                    Skills I Offer
                    <textarea
                      name="skillsOffered"
                      value={formData.skillsOffered}
                      onChange={handleChange}
                      placeholder="React, JavaScript, HTML"
                    />
                    <small>
                      Separate each skill with a comma.
                    </small>
                  </label>

                  <label>
                    Skills I Want
                    <textarea
                      name="skillsWanted"
                      value={formData.skillsWanted}
                      onChange={handleChange}
                      placeholder="Node.js, MongoDB, Python"
                    />
                    <small>
                      Separate each skill with a comma.
                    </small>
                  </label>

                </form>

              ) : (

                <>

                  <h2>{user.fullName}</h2>

                  <div className="profile-meta">

                    <span>
                      <MapPin size={14} />
                      {user.location || "Location not added"}
                    </span>

                    <span>
                      <CalendarDays size={14} />
                      Joined{" "}
                      {user.createdAt
                        ? new Date(
                            user.createdAt
                          ).toLocaleDateString()
                        : "Recently"}
                    </span>

                  </div>

                  <div className="profile-rating">
                    <Star size={16} />
                    <strong>4.9</strong>
                    <span>(67 reviews)</span>
                    <b>Available</b>
                  </div>

                  <p className="profile-bio">
                    {user.bio || "No bio added yet."}
                  </p>

                </>

              )}

              {/* PROFILE STATISTICS */}

              <div className="profile-stats">

                <div className="profile-stat">
                  <Award size={20} />
                  <h3>42</h3>
                  <p>Completed Swaps</p>
                </div>

                <div className="profile-stat">
                  <TrendingUp size={20} />
                  <h3>98%</h3>
                  <p>Success Rate</p>
                </div>

                <div className="profile-stat">
                  <Star size={20} />
                  <h3>4.9</h3>
                  <p>Avg. Rating</p>
                </div>

              </div>

            </div>

          </section>

          {/* SKILLS SECTION */}

          <section className="profile-skills-grid">

            <div className="profile-skill-card">

              <h3>Skills I Offer</h3>

              <div className="profile-tags offered">

                {user.skillsOffered?.length > 0 ? (
                  user.skillsOffered.map((skill, index) => (
                    <span key={`${skill}-${index}`}>
                      {skill}
                    </span>
                  ))
                ) : (
                  <p>No skills added yet.</p>
                )}

              </div>

            </div>

            <div className="profile-skill-card">

              <h3>Skills I Want</h3>

              <div className="profile-tags wanted">

                {user.skillsWanted?.length > 0 ? (
                  user.skillsWanted.map((skill, index) => (
                    <span key={`${skill}-${index}`}>
                      {skill}
                    </span>
                  ))
                ) : (
                  <p>No skills added yet.</p>
                )}

              </div>

            </div>

          </section>

          {/* SAMPLE REVIEWS */}

          <section className="profile-reviews">

            <h3>Reviews</h3>

            <p className="profile-review-note">
              Sample reviews — connected review functionality
              can be added separately.
            </p>

            <div className="profile-no-reviews">
              Reviews will appear here when the review feature
              is connected.
            </div>

          </section>

        </main>

      </div>

    </div>
  );
}

export default Profile;
