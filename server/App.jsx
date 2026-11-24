import React, { useState } from "react";
import "./App.css";

export default function App() {
  const [isRegister, setIsRegister] = useState(false);

  const [message, setMessage] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    setMessage("Login UI is ready!");
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setMessage("Registration UI is ready!");
  };

  const togglePage = () => {
    setMessage("");
    setIsRegister(!isRegister);
  };

  return (
    <div className="app">

      <div className="background-circle circle-one"></div>
      <div className="background-circle circle-two"></div>

      <div className="book-container">

        <div className="book">

          {/* Left Page */}
          <div className="left-page">
            <div className="library-logo">📚</div>

            <h2>Smart Library</h2>

            <p>
              Your knowledge journey
              starts here.
            </p>

            <div className="left-decoration">
              <span></span>
              <span></span>
              <span></span>
            </div>

            <small>Discover. Read. Learn.</small>
          </div>

          {/* Right Page Background */}
          <div className="right-page-background"></div>

          {/* Flip Page */}
          <div
            className={`flip-page ${
              isRegister ? "flipped" : ""
            }`}
          >

            {/* Login Page */}
            <div className="page-face front-page">

              <div className="form-content">

                <h1>Welcome Back</h1>
                <p className="subtitle">
                  Login to your account
                </p>

                <form onSubmit={handleLogin}>

                  <label>Email Address</label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    required
                  />

                  <label>Password</label>
                  <input
                    type="password"
                    placeholder="Enter your password"
                    required
                  />

                  <button type="submit" className="main-btn">
                    Login
                  </button>

                </form>

                <p className="switch-text">
                  Don't have an account?
                </p>

                <button
                  className="switch-btn"
                  onClick={togglePage}
                >
                  Create Account →
                </button>

                {message && !isRegister && (
                  <small className="message">{message}</small>
                )}

              </div>
            </div>

            {/* Register Page */}
            <div className="page-face back-page">

              <div className="form-content">

                <h1>Create Account</h1>
                <p className="subtitle">
                  Join Smart Library
                </p>

                <form onSubmit={handleRegister}>

                  <label>Full Name</label>
                  <input
                    type="text"
                    placeholder="Your full name"
                    required
                  />

                  <label>Email Address</label>
                  <input
                    type="email"
                    placeholder="Your email"
                    required
                  />

                  <label>Password</label>
                  <input
                    type="password"
                    placeholder="Create password"
                    required
                  />

                  <button type="submit" className="main-btn">
                    Register
                  </button>

                </form>

                <p className="switch-text">
                  Already have an account?
                </p>

                <button
                  className="switch-btn"
                  onClick={togglePage}
                >
                  ← Back to Login
                </button>

                {message && isRegister && (
                  <small className="message">{message}</small>
                )}

              </div>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
}