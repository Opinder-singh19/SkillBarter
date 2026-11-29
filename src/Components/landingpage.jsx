
import './landing.css';
import { Link } from 'react-router-dom';
import logo from "../assets/logo.png";

import {
  ArrowRight,
  Users,
  Shield,
  TrendingUp,
  Star,
  User
} from "lucide-react";

function LandingPage() {
  return (
    <div className="landing-page">

      {/* NAVBAR */}
      <nav className="top-bar">
        <div className="content">
          <div className="Logo">
            <img src={logo} alt="Skill Barter Logo" />
          </div>

          <h1 className="title">Skill-Barter</h1>
        </div>

        <ul className="icons">
          <li>
            <Link to="/login" className="Lg">
              Login
            </Link>
          </li>

          <li>
            <Link to="/signup" className="sgup">
              Sign Up
            </Link>
          </li>
        </ul>
      </nav>

      {/* HERO SECTION */}
      <div className="Main-C">
        <div className="main-t">
          <h1 className="heading">
            Exchange Skill, Learn Anything
          </h1>
        </div>

        <div className="mini-para">
          <p>
            Connect with talented individuals worldwide. Trade your
            expertise for knowledge you want to gain. No money required,
            just passion for learning.
          </p>
        </div>

        <div className="get-exp">
          <h3>
            <Link to="/signup" className="start">
              Get Started
              <ArrowRight className="arrow" size={12} />
            </Link>
          </h3>

          <h3 className="explore">Explore Skills</h3>
        </div>

        {/* STATS */}
        <div className="stats">
          <div className="stat-box">
            <h1>10K+</h1>
            <p>Active Users</p>
          </div>

          <div className="stat-box">
            <h1>500+</h1>
            <p>Skills Available</p>
          </div>

          <div className="stat-box">
            <h1>5K+</h1>
            <p>Successful Swaps</p>
          </div>
        </div>
      </div>

      {/* WHY CHOOSE SECTION */}
      <div className="down-thing">
        <div className="lower-t">
          <h1>Why Choose SkillBarter?</h1>
        </div>

        <div className="lower-p">
          <p>
            Join thousands of learners who are expanding their skillsets
            through our innovative barter platform.
          </p>
        </div>
      </div>

      {/* FEATURE CARDS */}
      <div className="three-box">

        <div className="users">
          <Users className="l-icons" size={35} />

          <h3 className="l-head">
            Smart Skill Matching
          </h3>

          <p className="l-para">
            Our AI-powered algorithm connects you with users whose skills
            match your learning goals.
          </p>
        </div>

        <div className="secure">
          <Shield className="l-icons" size={35} />

          <h3 className="l-head">
            Secure Requests
          </h3>

          <p className="l-para">
            Built-in verification system ensures safe and reliable skill
            exchanges.
          </p>
        </div>

        <div className="trending">
          <TrendingUp className="l-icons" size={35} />

          <h3 className="l-head">
            Community Learning
          </h3>

          <p className="l-para">
            Join a thriving community of learners and teachers helping
            each other grow.
          </p>
        </div>

      </div>

      {/* TESTIMONIAL SECTION */}
      <div className="user-sec">

        <div className="user-head">
          <h1 className="user-h">
            What Our Users Say
          </h1>

          <p>
            Real stories from real people who've transformed their careers
            through skill exchange.
          </p>
        </div>

        <div className="users-card">

          <div className="opinder">
            <div className="star">
              {[1, 2, 3, 4, 5].map(star => (
                <Star
                  key={star}
                  size={20}
                  fill="gold"
                  color="gold"
                />
              ))}
            </div>

            <p className="user-para">
              "I traded my design skills for coding lessons. Best
              decision ever! The community is amazing."
            </p>

            <div className="u-Profile">
              <User className="lower-icon" size={35} />

              <div className="u-name">
                <h3>Opinder Singh</h3>
                <p>MERN Developer</p>
              </div>
            </div>
          </div>

          <div className="shubhdeep">
            <div className="star">
              {[1, 2, 3, 4, 5].map(star => (
                <Star
                  key={star}
                  size={20}
                  fill="gold"
                  color="gold"
                />
              ))}
            </div>

            <p className="user-para">
              "Finally found a way to learn marketing without spending
              thousands. Highly recommend!"
            </p>

            <div className="u-Profile">
              <User className="lower-icon" size={35} />

              <div className="u-name">
                <h3>Shubhdeep Lotra</h3>
                <p>Java Developer</p>
              </div>
            </div>
          </div>

          <div className="himanshu">
            <div className="star">
              {[1, 2, 3, 4, 5].map(star => (
                <Star
                  key={star}
                  size={20}
                  fill="gold"
                  color="gold"
                />
              ))}
            </div>

            <p className="user-para">
              "The platform made it so easy to connect with skilled
              professionals. Love the barter system!"
            </p>

            <div className="u-Profile">
              <User className="lower-icon" size={35} />

              <div className="u-name">
                <h3>Himanshu</h3>
                <p>Cyber Security</p>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* LAST CALL TO ACTION */}
      <div className="Last">
        <div>
          <h1 className="L-heading">
            Ready to Start Your Journey?
          </h1>

          <p className="L-para">
            Join our community today and unlock unlimited learning
            opportunities.
          </p>

          <div className="L-btn">
            <h4>
              <Link to="/signup">
                Get Started Free
                <ArrowRight className="L-icon" size={15} />
              </Link>
            </h4>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="Footer">

        <div className="ok">
          <div className="f-logo">
            <img src={logo} alt="SkillBarter" />

            <h3 className="footer-h3">
              SkillBarter
            </h3>
          </div>

          <p className="footer-para">
            Exchange skills, learn anything, grow together.
          </p>
        </div>

        <div>
          <ul className="footer-things">
            <li>About</li>
            <li>Privacy</li>
            <li>Terms</li>
            <li>Contact</li>
          </ul>
        </div>

        <p className="footer-para">
          © 2026 SkillBarter. All rights reserved
        </p>

      </div>

    </div>
  );
}

export default LandingPage;
