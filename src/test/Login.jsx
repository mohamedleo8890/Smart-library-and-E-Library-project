import React from "react";

export default function Login({
  loginData,
  handleLoginChange,
  handleLogin,
  setIsRegister,
  message
}) {
  return (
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
          onClick={() => setIsRegister(true)}
        >
          Create Account →
        </button>

        {message && (
          <small className="message">
            {message}
          </small>
        )}

      </div>
    </div>
  );
}