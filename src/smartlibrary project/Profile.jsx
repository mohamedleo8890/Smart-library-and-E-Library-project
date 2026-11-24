
import React, { useState } from "react";
import "./Profile.css";

export default function Profile({ user, onLogout, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...user });

  const changeValue = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };
  // update form state on input change

  const saveProfile = (e) => {
    e.preventDefault();
    onUpdate(form);
    setEditing(false);
  };

  return (
    <div className="profile-app">

      {/* SIDEBAR */}
      <aside className="profile-sidebar">

        <h2 className="brand">
          <span>📚</span> SMART<br /> LIBRARY
        </h2>

        <nav>
          <a href="#home">⌂ <span>Home</span></a>
          <a href="#explore">⌕ <span>Explore Books</span></a>
          <a href="#reservations">▦ <span>My Reservations</span></a>
          <a href="#borrowings">▤ <span>My Borrowings</span></a>
          <a href="#favorites">♥ <span>Favorites</span></a>
          <a href="#profile" className="active">● <span>Profile</span></a>
          <a href="#help">? <span>Help</span></a>
        </nav>

      {/*  <div className="sidebar-footer">
          <span>🏛️</span>
          <p>Read · Learn · Grow</p>
        </div> */}

      </aside>

      {/* MAIN */}
      <main className="profile-main">

        <header className="profile-topbar">
          <input
            type="search"
            placeholder="⌕   Search for books..."
          />

          <div className="top-user">
            <span>🔔</span>
            <div className="small-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="profile-heading">
          <h1>My Profile</h1>
          <p>⌂　› Dashboard　› Profile</p>
        </div>

        {/* USER HEADER */}
        <section className="profile-banner">

          <div className="profile-avatar">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div className="banner-divider"></div>

          <div className="banner-info">
            <div className="name-line">
              <h2>{user.name}</h2>
              <span className="student-badge">🎓 Student</span>
            </div>

            <p>✉　{user.email}</p>
            <p>▦　Member Since: {user.memberSince}</p>
          </div>

          <button
            className="banner-edit"
            onClick={() => {
              setForm({ ...user });
              setEditing(true);
            }}
          >
            ✎ Edit Profile
          </button>
          <div className="banner-decoration">📖</div>

        </section>

        {/* INFORMATION AND ACTIVITY */}
        <div className="profile-grid">

          {/* PERSONAL INFORMATION */}
          <section className="profile-card">

            <h2> Personal Information</h2>

            {editing ? (

              <form className="profile-edit-form" onSubmit={saveProfile}>

                <label>Full Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={changeValue}
                  required
                />

                <label>Email Address</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={changeValue}
                  required
                />

                <label>Phone Number</label>
                <input
                  name="phone"
                  value={form.phone || ""}
                  onChange={changeValue}
                />
                <label>Department</label>
                <input
                  name="department"
                  value={form.department || ""}
                  onChange={changeValue}
                />

                <div className="edit-actions">
                  <button type="submit">Save Changes</button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}>  Cancel </button>
                  
                </div>

              </form>
            ) : (

              <>
                <div className="info-row">
                  <strong>Full Name:</strong>
                  <span>{user.name}</span>
                </div>

                <div className="info-row">
                  <strong>Email Address:</strong>
                  <span>{user.email}</span>
                </div>

                <div className="info-row">
                  <strong>Student ID:</strong>
                  <span>{user.studentId || "Not assigned"}</span>
                </div>

                <div className="info-row">
                  <strong>Phone Number:</strong>
                  <span>{user.phone || "Not added"}</span>
                </div>

                <div className="info-row">
                  <strong>Department:</strong>
                  <span>{user.department || "Not added"}</span>
                </div>
                <button
                  className="edit-information"
                  onClick={() => setEditing(true)}
                >
                  ✎ Edit Information
                </button>
              </>

            )}

          </section>

          {/* LIBRARY ACTIVITY */}
          <section className="profile-card">

            <h2>▥ Library Activity</h2>

            <div className="activity-grid">

              <div className="activity-item blue">
                <span>📘</span>
                <div>
                  <h3>0</h3>
                  <p>Books Borrowed</p>
                </div>
              </div>
              <div className="activity-item green">
                <span>◷</span>
                <div>
                  <h3>0</h3>
                  <p>Currently Borrowed</p>
                </div>
              </div>

              <div className="activity-item purple">
                <span>▦</span>
                <div>
                  <h3>0</h3>
                  <p>Reservations</p>
                </div>
              </div>
              <div className="activity-item red">
                <span>♥</span>
                <div>
                  <h3>0</h3>
                  <p>Favorites</p>
                </div>
              </div>

            </div>
          </section>

        </div>

        <button className="profile-logout" onClick={onLogout}>
          ↪ Logout
        </button>

      </main>
    </div>
  );
}
