import { Routes, Route } from "react-router-dom";

import LandingPage from "./Components/landingpage";
import Login from "./Components/Login";
import Signup from "./Components/signup";
import ProtectedRoute from "./Components/ProtectedRoute";

import Dashboard from "./Dashboard/Udashboard";
import Discover from "./Discover/Discover";
import MyRequest from "./MyRequest/MyRequest";
import Profile from "./Profile/Profile";
import Messages from "./Messages/Messages";
import Setting from "./Setting/Setting";
import "./darkMode.css";

import { ThemeProvider } from "./ThemeContext";

function App() {
  return (
    <ThemeProvider>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="/requests" element={<MyRequest />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/settings" element={<Setting />} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}

export default App;