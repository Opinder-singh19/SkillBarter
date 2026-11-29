
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useTheme } from "../ThemeContext";

import {
  LayoutDashboard,
  Users,
  Send,
  MessageCircle,
  UserRound,
  Settings as SettingsIcon,
  Bell,
  Lock,
  Moon,
} from "lucide-react";

import "./Setting.css";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { name: "Discover Users", icon: Users, path: "/discover" },
  { name: "My Requests", icon: Send, path: "/requests" },
  { name: "Messages", icon: MessageCircle, path: "/messages" },
  { name: "Profile", icon: UserRound, path: "/profile" },
  { name: "Settings", icon: SettingsIcon, path: "/settings" },
];

function Setting() {
  // Shared theme from ThemeContext
  const { darkMode, setTheme } = useTheme();

  const [profile, setProfile] = useState({
    name: "John Doe",
    email: "john.doe@example.com",
    location: "San Francisco, CA",
    bio: "Full-stack developer passionate about building scalable web applications.",
  });

  const [password, setPassword] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });

  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    requests: true,
    messages: true,
  });

  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleProfileSubmit = (e) => {
    e.preventDefault();

    setProfileMessage("Profile changes saved successfully!");

    setTimeout(() => {
      setProfileMessage("");
    }, 3000);
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPassword((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();

    if (!password.current || !password.newPassword || !password.confirm) {
      setPasswordMessage("Please fill in all password fields.");
      return;
    }

    if (password.newPassword.length < 8) {
      setPasswordMessage("New password must contain at least 8 characters.");
      return;
    }

    if (password.newPassword !== password.confirm) {
      setPasswordMessage("New password and confirm password do not match.");
      return;
    }

    setPasswordMessage("Password form validated successfully!");

    setPassword({
      current: "",
      newPassword: "",
      confirm: "",
    });
  };

  const toggleNotification = (key) => {
    setNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Toggle the theme for the entire application
  const toggleDarkMode = () => {
    setTheme(darkMode ? "light" : "dark");
  };

  return (
    <div className={`setting-container ${darkMode ? "dark-theme" : ""}`}>
      {/* TOP NAVBAR */}
      <nav className="setting-navbar">
        <div className="setting-brand">
          <div className="setting-logo">SB</div>
          <h3>SkillBarter</h3>
        </div>

        <div className="setting-nav-right">
          <NavLink to="/discover">Discover</NavLink>

          <NavLink to="/dashboard">Dashboard</NavLink>

          <NavLink to="/messages" className="setting-nav-icon">
            <MessageCircle size={21} />
            <span className="setting-dot"></span>
          </NavLink>

          <div className="setting-nav-icon">
            <Bell size={21} />
            <span className="setting-dot"></span>
          </div>

          <NavLink to="/profile" className="setting-user">
            <UserRound size={21} />
          </NavLink>
        </div>
      </nav>

      <div className="setting-layout">
        {/* SIDEBAR */}
        <aside className="setting-sidebar">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `setting-menu ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </aside>

        {/* MAIN CONTENT */}
        <main className="setting-main">
          <div className="setting-heading">
            <h1>Settings</h1>
            <p>Manage your account preferences</p>
          </div>

          {/* PROFILE SETTINGS */}
          <section className="setting-card">
            <div className="setting-card-header">
              <div className="setting-card-icon purple-icon">
                <UserRound size={18} />
              </div>

              <div>
                <h3>Profile Settings</h3>
                <p>Update your personal information</p>
              </div>
            </div>

            <form className="setting-form" onSubmit={handleProfileSubmit}>
              <div className="setting-field">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleProfileChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="setting-field">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleProfileChange}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="setting-field">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  value={profile.location}
                  onChange={handleProfileChange}
                  placeholder="Enter your location"
                />
              </div>

              <div className="setting-field">
                <label>Bio</label>
                <textarea
                  name="bio"
                  value={profile.bio}
                  onChange={handleProfileChange}
                  placeholder="Tell others about yourself"
                />
              </div>

              {profileMessage && (
                <p className="setting-success">{profileMessage}</p>
              )}

              <button type="submit" className="setting-save-btn">
                Save Changes
              </button>
            </form>
          </section>

          {/* CHANGE PASSWORD */}
          <section className="setting-card">
            <div className="setting-card-header">
              <div className="setting-card-icon orange-icon">
                <Lock size={18} />
              </div>

              <div>
                <h3>Change Password</h3>
                <p>Update your password to keep your account secure</p>
              </div>
            </div>

            <form className="setting-form" onSubmit={handlePasswordSubmit}>
              <div className="setting-field">
                <label>Current Password</label>
                <input
                  type="password"
                  name="current"
                  value={password.current}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                  required
                />
              </div>

              <div className="setting-field">
                <label>New Password</label>
                <input
                  type="password"
                  name="newPassword"
                  value={password.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password"
                  required
                />
              </div>

              <div className="setting-field">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  name="confirm"
                  value={password.confirm}
                  onChange={handlePasswordChange}
                  placeholder="Confirm new password"
                  required
                />
              </div>

              {passwordMessage && (
                <p className="setting-feedback">{passwordMessage}</p>
              )}

              <button type="submit" className="setting-password-btn">
                Update Password
              </button>
            </form>
          </section>

          {/* NOTIFICATION PREFERENCES */}
          <section className="setting-card">
            <div className="setting-card-header">
              <div className="setting-card-icon green-icon">
                <Bell size={18} />
              </div>

              <div>
                <h3>Notification Preferences</h3>
                <p>Choose what notifications you receive</p>
              </div>
            </div>

            <div className="setting-options">
              {[
                {
                  key: "email",
                  title: "Email Notifications",
                  description: "Receive notifications via email",
                },
                {
                  key: "push",
                  title: "Push Notifications",
                  description: "Receive push notifications",
                },
                {
                  key: "requests",
                  title: "Swap Requests",
                  description: "Get notified about new swap requests",
                },
                {
                  key: "messages",
                  title: "Messages",
                  description: "Get notified about new messages",
                },
              ].map((item) => (
                <div className="setting-option" key={item.key}>
                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={notifications[item.key]}
                    className={`setting-switch ${
                      notifications[item.key] ? "on" : ""
                    }`}
                    onClick={() => toggleNotification(item.key)}
                    aria-label={item.title}
                  >
                    <span></span>
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* APPEARANCE */}
          <section className="setting-card">
            <div className="setting-card-header">
              <div className="setting-card-icon pink-icon">
                <Moon size={18} />
              </div>

              <div>
                <h3>Appearance</h3>
                <p>Customize how the app looks</p>
              </div>
            </div>

            <div className="setting-options">
              <div className="setting-option">
                <div>
                  <h4>Dark Mode</h4>
                  <p>Enable dark theme across the application</p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={darkMode}
                  className={`setting-switch ${darkMode ? "on" : ""}`}
                  onClick={toggleDarkMode}
                  aria-label="Dark mode"
                >
                  <span></span>
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default Setting;
