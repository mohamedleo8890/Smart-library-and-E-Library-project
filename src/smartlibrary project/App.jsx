
import React, { useState } from "react";
import "./App.css";
import Profile from "./Profile";
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete
//delete




export default function App() {
  const [isRegister, setIsRegister] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [message, setMessage] = useState("");

  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [loginData, setLoginData] = useState({
    email: "",
    password: ""
  });

  const handleRegister = (e) => {
    e.preventDefault();

    const savedUser = JSON.parse(
      localStorage.getItem("smartLibraryUser") || "null"
    );

    if (savedUser && savedUser.email === registerData.email) {
      setMessage("This email is already registered!");
      return;
    }

    const newUser = {
      ...registerData,
      department: "Computer Science",
      studentId: "Not assigned",
      memberSince: new Date().toLocaleDateString()
    };

    localStorage.setItem(
      "smartLibraryUser",
      JSON.stringify(newUser)
    );

    setMessage("Account created successfully!");

    setLoginData({
      email: newUser.email,
      password: ""
    });

    setIsRegister(false);
  };
  const handleLogin = (e) => {
    e.preventDefault();

    const savedUser = JSON.parse(
      localStorage.getItem("smartLibraryUser") || "null"
    );

    if (
      !savedUser ||
      savedUser.email !== loginData.email ||
      savedUser.password !== loginData.password
    ) {
      setMessage("Invalid email or password!");
      return;
    }

    setCurrentUser(savedUser);
    setMessage("");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setLoginData({
      email: "",
      password: ""
    });
    setMessage("");
    setIsRegister(false);
  };

  const handleUpdateProfile = (updatedUser) => {
    localStorage.setItem(
      "smartLibraryUser",
      JSON.stringify(updatedUser)
    );

    setCurrentUser(updatedUser);
  };

  if (currentUser) {
    return (
      <Profile
        user={currentUser}
        onLogout={handleLogout}
        onUpdate={handleUpdateProfile}
      />
    );
  }

  const handleRegisterChange = (e) => {
    setRegisterData({
      ...registerData,
      [e.target.name]: e.target.value
    });
  };

  const handleLoginChange = (e) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="app">

      <div className="background-circle circle-one"></div>
      <div className="background-circle circle-two"></div>

      <div className="book-container">
        <div className="book">

          <div className="left-page">
            <div className="library-logo">📚</div>
            <h2>Smart Library</h2>
            <p>Your knowledge journey starts here.</p>
            <div className="left-decoration">
              <span></span>
              <span></span>
              <span></span>
            </div>
            <small>Discover. Read. Learn.</small>
          </div>

          <div className="right-page-background"></div>

          <div className={`flip-page ${isRegister ? "flipped" : ""}`}>

            {/* LOGIN */}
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
                    name="email"
                    placeholder="Enter your email"
                    value={loginData.email}
                    onChange={handleLoginChange}
                    required
                  />

                  <label>Password</label>
                  <input
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    value={loginData.password}
                    onChange={handleLoginChange}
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
                  type="button"
                  onClick={() => {
                    setMessage("");
                    setIsRegister(true);
                  }}
                >
                  Create Account →
                </button>

                {message && !isRegister && (
                  <small className="message">{message}</small>
                )}
              </div>
            </div>

            {/* REGISTER */}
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
                    name="name"
                    placeholder="Your full name"
                    value={registerData.name}
                    onChange={handleRegisterChange}
                    required
                  />

                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Your email"
                    value={registerData.email}
                    onChange={handleRegisterChange}
                    required
                  />

                  <label>Password</label>
                  <input
                    type="password"
                    name="password"
                    placeholder="Create password"
                    value={registerData.password}
                    onChange={handleRegisterChange}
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
                  type="button"
                  onClick={() => {
                    setMessage("");
                    setIsRegister(false);
                  }}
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
