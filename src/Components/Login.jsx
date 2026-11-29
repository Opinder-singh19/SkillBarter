
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import "./Login.css";
import logo from "../assets/logo.png";
import API_BASE_URL from "../api";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/dashboard");
    } catch (error) {
      setMessage(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="background">

      {/* Logo and Heading */}
      <div className="login-heading">
        <img
          className="l-Logo"
          src={logo}
          alt="Skill Barter Logo"
        />

        <h1>Welcome Back</h1>
        <p>Login to continue your learning journey</p>
      </div>

      {/* Login Card */}
      <div className="form">

        <form onSubmit={handleSubmit}>

          {/* Email */}
          <div className="label-box">
            <label htmlFor="Email">Email Address</label>
          </div>

          <div className="form-head">
            <Mail className="Mail-l" size={23} />

            <input
              className="input-n"
              type="email"
              id="Email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* Password */}
          <div className="label-box1">
            <label htmlFor="Password">Password</label>
          </div>

          <div className="form-pass">
            <Lock className="lock-l" size={23} />

            <input
              className="pass-l"
              type="password"
              id="Password"
              name="password"
              placeholder="********"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          {/* Remember and Forgot Password */}
          <div className="check-forg">
            <label className="check">
              <input className="t-box" type="checkbox" />
              Remember me
            </label>

            <Link className="forg" to="/forgotpass">
              Forgot password?
            </Link>
          </div>

          {/* Error Message */}
          {message && (
            <p className="login-error" role="alert">
              {message}
            </p>
          )}

          {/* Login Button */}
          <button
            className="signin-f"
            type="submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>

          {/* Divider */}
          <div className="continue">
            <hr />
            <span>Or continue with</span>
            <hr />
          </div>

        </form>

        {/* Social Login */}
        <div className="Login">
          <button className="social-btn" type="button">
            <FcGoogle size={25} />
            Google
          </button>

          <button className="social-btn" type="button">
            <FaGithub size={25} />
            Github
          </button>
        </div>

        {/* Signup Link */}
        <div className="Last-prtion">
          <span>Don't have an account?</span>
          <Link to="/signup">Sign up</Link>
        </div>

      </div>
    </div>
  );
}

export default Login;
