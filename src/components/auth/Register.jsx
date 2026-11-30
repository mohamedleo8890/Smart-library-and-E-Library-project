import React from "react";

export default function Register({
  registerData,
  handleRegisterChange,
  handleRegister,
  setIsRegister,
  message
}) {
  return (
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
          <label>Account Type</label>

<select
  name="role"
  value={registerData.role}
  onChange={handleRegisterChange}
  required
>
  <option value="student">Student</option>
  <option value="librarian">Librarian</option>
</select>

{registerData.role === "student" && (
  <>
    <label>Department</label>

    <select
      name="department"
      value={registerData.department}
      onChange={handleRegisterChange}
      required
    >
      <option value="">Select your department</option>
      <option value="Computer Science">Computer Science</option>
      <option value="Information Systems">Information Systems</option>
      <option value="Information Technology">Information Technology</option>
      <option value="Artificial Intelligence">Artificial Intelligence</option>
      <option value="Cyber Security">Cyber Security</option>
      <option value="Business Administration">Business Administration</option>
      <option value="Other">Other</option>
    </select>
  </>
)}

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
          onClick={() => setIsRegister(false)}
        >
          ← Back to Login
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