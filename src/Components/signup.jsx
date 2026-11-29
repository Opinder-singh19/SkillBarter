
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { User, Upload, Mail, Lock } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import "./sign.css";
import logo from "../assets/logo.png";
import API_BASE_URL from "../api";

function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [agree, setAgree] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handle signup
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (formData.password !== formData.confirmPassword) {
      setMessage("Passwords do not match!");
      return;
    }

    if (!agree) {
      setMessage("Please accept the Terms and Privacy Policy.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
         `${API_BASE_URL}/api/auth/signup`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: formData.fullName,
            email: formData.email,
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Signup failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/dashboard");
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="Sign-container">

      {/* Logo and Heading */}
      <div className="Start1">
        <img
          className="s-Logo"
          src={logo}
          alt="Skill Barter Logo"
        />

        <h2>Create Your Account</h2>
        <p>Join thousands of learners today</p>
      </div>

      {/* Signup Card */}
      <div className="Sign-div">

        {/* Profile Icon */}
        <div className="Sign-icon">
          <User className="sign-u" size={75} />
          <Upload className="sign-upload" size={25} />
        </div>

        {/* Signup Form */}
        <div className="Form">
          <form onSubmit={handleSubmit}>

            {/* Full Name */}
            <label className="sign-label" htmlFor="fullname">
              Full Name
            </label>

            <div className="sign-uname">
              <User className="sign-icon" size={21} />

              <input
                className="sign-input"
                type="text"
                id="fullname"
                name="fullName"
                placeholder="Enter your Name"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>

            {/* Email */}
            <label className="sign-label" htmlFor="email">
              Email Address
            </label>

            <div className="sign-uemail">
              <Mail className="sign-icon" size={21} />

              <input
                className="sign-input"
                type="email"
                id="email"
                name="email"
                placeholder="You@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            {/* Password */}
            <label className="sign-label" htmlFor="password">
              Password
            </label>

            <div className="sign-upass">
              <Lock className="sign-icon" size={21} />

              <input
                className="sign-input"
                type="password"
                id="password"
                name="password"
                placeholder="********"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                required
              />
            </div>

            {/* Confirm Password */}
            <label className="sign-label" htmlFor="new-pass">
              Confirm Password
            </label>

            <div className="signnew-pass">
              <Lock className="sign-icon" size={21} />

              <input
                className="sign-input"
                type="password"
                id="new-pass"
                name="confirmPassword"
                placeholder="********"
                value={formData.confirmPassword}
                onChange={handleChange}
                minLength={8}
                required
              />
            </div>

            {/* Terms and Conditions */}
            <label className="sign-check">
              <input
                className="sign-check1"
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
              />

              <span>
                I agree to the Terms of Service and Privacy Policy
              </span>
            </label>

            {/* Error Message */}
            {message && (
              <p className="signup-message" role="alert">
                {message}
              </p>
            )}

            {/* Signup Button */}
            <button
              className="sign-btn"
              type="submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

          </form>

          {/* Social Divider */}
          <div className="sign-extra">
            <hr />
            <span>Or Sign up With</span>
            <hr />
          </div>

          {/* Social Buttons */}
          <div className="sign">
            <button className="sign-social-btn" type="button">
              <FcGoogle size={24} />
              Google
            </button>

            <button className="sign-social-btn" type="button">
              <FaGithub size={24} />
              Github
            </button>
          </div>

          {/* Login Link */}
          <div className="sign-last">
            <span>Already have an account?</span>
            <Link to="/login">Sign in</Link>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Signup;
