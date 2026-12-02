import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { BookEditor } from "./LibraryPages";
import "./Profile.css";

export default function Profile({
  user,
  onLogout,
  onUpdate,
  favorites = [],
  reservations = [],
  borrowings = [],
  myBooks = [],
  onSaveBook,
  onDeleteBook,
}) {
  const [editing, setEditing] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [form, setForm] = useState({ ...user });

  useEffect(() => {
    setForm({ ...user });
  }, [user]);

  const changeValue = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    await onUpdate(form);
    setEditing(false);
  };

  const saveBook = async (book) => {
    await onSaveBook(book);
    setEditingBook(null);
  };

  return (
    <div className="profile-app">
      {/* SIDEBAR */}
      <Sidebar onLogout={onLogout} />

      {/* MAIN */}
      <main className="profile-main">
        <header className="profile-topbar">
          <div className="top-user">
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
              <span className="student-badge">
                {user.role === "librarian" ? "📖 Librarian" : "🎓 Student"}
              </span>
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
            <h2>Personal Information</h2>

            {editing ? (
              <form className="profile-edit-form" onSubmit={saveProfile}>
                <label>Full Name</label>
                <input
                  name="name"
                  value={form.name || ""}
                  onChange={changeValue}
                  required
                />

                <label>Email Address</label>
                <input
                  name="email"
                  type="email"
                  value={form.email || ""}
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
                    onClick={() => {
                      setForm({ ...user });
                      setEditing(false);
                    }}
                  >
                    Cancel
                  </button>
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
                  onClick={() => {
                    setForm({ ...user });
                    setEditing(true);
                  }}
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
                  <h3>{borrowings.length}</h3>
                  <p>Total Borrowings</p>
                </div>
              </div>

              <div className="activity-item green">
                <span>◷</span>
                <div>
                  <h3>
                    {borrowings.filter(
                      (item) => item.status === "Borrowed"
                    ).length}
                  </h3>
                  <p>Currently Borrowed</p>
                </div>
              </div>

              <div className="activity-item purple">
                <span>▦</span>
                <div>
                  <h3>
                    {reservations.filter(
                      (item) => item.status === "Pending"
                    ).length}
                  </h3>
                  <p>Active Reservations</p>
                </div>
              </div>

              <div className="activity-item red">
                <span>♥</span>
                <div>
                  <h3>{favorites.length}</h3>
                  <p>Favorites</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* MANAGE BOOKS */}
        {user.role === "librarian" && (
          <section className="profile-card manage-books-section">
            <h2>Manage Added Books</h2>
            <p className="manage-books-subtitle">
              Edit or delete books that you added.
            </p>

            {myBooks.length === 0 ? (
              <p className="empty-message">
                You haven't added any books yet.
              </p>
            ) : (
              <div className="managed-books-grid">
                {myBooks.map((book) => (
                  <article
                    className="library-book-card managed-book-card"
                    key={book.id}
                  >
                    <div className="library-book-cover">
                      {book.imageUrl || book.coverImage || book.image ? (
                        <img
                          src={
                            book.imageUrl ||
                            book.coverImage ||
                            book.image
                          }
                          alt={`${book.title} cover`}
                        />
                      ) : (
                        <span>No Cover Image</span>
                      )}
                    </div>

                    <div className="library-book-info managed-book-details">
                      <span className="library-category">
                        {book.category}
                      </span>

                      <h3>{book.title}</h3>
                      <p>By {book.author}</p>

                      {book.description && (
                        <p className="book-description">
                          {book.description}
                        </p>
                      )}

                      {editingBook === book.id ? (
                        <BookEditor
                          initialBook={book}
                          onSave={saveBook}
                          onCancel={() => setEditingBook(null)}
                        />
                      ) : (
                        <div className="book-actions managed-book-actions">
                          <button
                            className="managed-edit-button"
                            onClick={() => setEditingBook(book.id)}
                          >
                            Edit
                          </button>

                          <button
                            className="managed-delete-button"
                            onClick={() => onDeleteBook(book.id)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        <button className="profile-logout" onClick={onLogout}>
          ↪ Logout
        </button>
      </main>
    </div>
  );
}