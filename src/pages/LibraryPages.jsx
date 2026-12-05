import React, { useState } from "react";
import { Link } from "react-router-dom";
import Sidebar, { ThemeToggle } from "../components/Sidebar";
import "./LibraryPages.css";

const BOOK_CATEGORIES = [
  "Programming", "Computer Science", "Information Technology",
  "Artificial Intelligence", "Data Science", "Cybersecurity",
  "Software Engineering", "Networking", "Mathematics", "Physics",
  "Chemistry", "Biology", "Engineering", "Business", "Economics",
  "Finance", "Management", "History", "Geography", "Literature",
  "Language", "Philosophy", "Psychology", "Education", "Medicine",
  "Design", "Science", "Self-Development", "Other",
];

function BookInfoModal({ book, onClose }) {
  if (!book) return null;

  const cover = book.imageUrl || book.coverImage || book.image || "";

  const publicationDate = book.createdAt
    ? new Date(book.createdAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric"
      })
    : "Not available";

  const borrowedTimes = book.borrowedTimes ?? 0;

  return (
    <div className="book-info-overlay" onClick={onClose}>
      <section
        className="book-info-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-info-title"
        onClick={event => event.stopPropagation()}
      >
        <button
          className="book-info-close"
          type="button"
          onClick={onClose}
          aria-label="Close details"
        >
          ×
        </button>

        <div className="book-info-modal-cover">
          {cover ? (
            <img src={cover} alt={`${book.title} cover`} />
          ) : (
            <span>No Cover Image</span>
          )}
        </div>

        <div className="book-info-modal-content">
          <span className="library-category">
            {book.category || "Uncategorized"}
          </span>

          <h2 id="book-info-title">{book.title}</h2>

          <p>
            <strong>Author:</strong> {book.author}
          </p>

          <p>
            <strong>Publication Date:</strong> {publicationDate}
          </p>

          <p>
            <strong>Times Borrowed:</strong> {borrowedTimes}
          </p>

          <p>
            <strong>Availability:</strong>{" "}
            {book.available === false
              ? "Currently unavailable"
              : "Available"}
          </p>

          <p className="book-info-description">
            {book.description ||
              "No additional description is available for this book."}
          </p>
        </div>
      </section>
    </div>
  );
}

function PageLayout({ title, subtitle, user, onLogout, darkMode, onToggleDarkMode, children }) {
  return (
    <div className="library-layout">
      <Sidebar onLogout={onLogout} />

      <main className="library-main">
        <header className="library-header">
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>

          <div className="top-user">
            <ThemeToggle darkMode={darkMode} onToggleDarkMode={onToggleDarkMode} />
            <div className="small-avatar">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt="Profile" />
              ) : (
                <span>{user?.name?.charAt(0)?.toUpperCase() || "U"}</span>
              )}
            </div>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}

// EXPLORE BOOKS

export function ExploreBooks({
  user,
  books = [],
  favorites = [],
  toggleFavorite,
  addReservation,
  onAddBook,
  onLogout,
  darkMode,
  onToggleDarkMode,
  publicBooksLoading = false,
  publicBooksError = "",
  retryPublicBooks,
  embedded = false
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    category: "Programming",
    description: "",
    imageUrl: ""
  });
  const [savingBook, setSavingBook] = useState(false);
  const [infoBook, setInfoBook] = useState(null);

  const categories = ["All", ...BOOK_CATEGORIES];

  const filteredBooks = books.filter(book => {
    const title = (book.title || "").toLowerCase();
    const author = (book.author || "").toLowerCase();
    const query = search.toLowerCase();
    const matchesSearch = title.includes(query) || author.includes(query);
    const matchesCategory = category === "All" || book.category === category;

    return matchesSearch && matchesCategory;
  });

  const isFavorite = bookId =>
    favorites.some(item => item.bookId === bookId);

  const content = (
    <>
      {embedded && (
        <div className="embedded-explore-heading">
          <h2>Explore Books</h2>
          <p>Discover your next favorite book.</p>
        </div>
      )}

      {user?.role === "librarian" && (
        <div className="home-librarian-add">
          {!showAddForm ? (
            <button
              className="add-book-toggle"
              onClick={() => setShowAddForm(true)}
            >
              + Add Book
            </button>
          ) : (
            <form
              className="home-add-book-form"
              onSubmit={async event => {
                event.preventDefault();

                if (typeof onAddBook !== "function") {
                  alert("Add Book is not connected. Please check App.jsx.");
                  return;
                }

                try {
                  setSavingBook(true);
                  await onAddBook(newBook);

                  setNewBook({
                    title: "",
                    author: "",
                    category: "Programming",
                    description: "",
                    imageUrl: ""
                  });

                  setShowAddForm(false);
                } catch (error) {
                  console.error("Error adding book:", error);
                } finally {
                  setSavingBook(false);
                }
              }}
            >
              <h3>Add New Book</h3>

              <input
                placeholder="Book title"
                value={newBook.title}
                onChange={e => setNewBook({ ...newBook, title: e.target.value })}
                required
              />

              <input
                placeholder="Author"
                value={newBook.author}
                onChange={e => setNewBook({ ...newBook, author: e.target.value })}
                required
              />

              <select
                value={newBook.category}
                onChange={e => setNewBook({ ...newBook, category: e.target.value })}
                required
              >
                {BOOK_CATEGORIES.map(item => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>

              <input
                placeholder="Book cover image URL (optional)"
                value={newBook.imageUrl}
                onChange={e => setNewBook({ ...newBook, imageUrl: e.target.value })}
              />

              <label className="home-cover-upload">
                Or upload a cover image
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={event => {
                    const file = event.target.files?.[0];
                    if (!file) return;

                    if (file.size > 5 * 1024 * 1024) {
                      alert("Please choose an image smaller than 5 MB.");
                      event.target.value = "";
                      return;
                    }

                    const reader = new FileReader();
                    reader.onload = () =>
                      setNewBook(current => ({
                        ...current,
                        imageUrl: String(reader.result || "")
                      }));

                    reader.readAsDataURL(file);
                  }}
                />
              </label>

              <textarea
                placeholder="Description"
                rows="3"
                value={newBook.description}
                onChange={e => setNewBook({ ...newBook, description: e.target.value })}
              />

              <div className="home-add-book-actions">
                <button type="submit" disabled={savingBook}>
                  {savingBook ? "Saving..." : "Save Book"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="library-controls">
        <input
          type="search"
          placeholder="Search by title or author..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          {categories.map(item => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>

      {publicBooksLoading && (
        <p className="empty-message">Loading books...</p>
      )}

      {!publicBooksLoading && publicBooksError && (
        <div className="public-books-error">
          <p>{publicBooksError}</p>
          {typeof retryPublicBooks === "function" && (
            <button type="button" onClick={retryPublicBooks}>
              Try again
            </button>
          )}
        </div>
      )}

      <div className="library-book-grid">
        {!publicBooksLoading && !publicBooksError &&
          filteredBooks.map(book => {
            const cover = book.imageUrl || book.coverImage || book.image || "";

            return (
              <div className="library-book-card" key={book.id}>
                <div className="library-book-cover">
                  {cover ? (
                    <img src={cover} alt={`${book.title} cover`} />
                  ) : (
                    <span>No Cover Image</span>
                  )}
                </div>

                <div className="library-book-info">
                  <span className="library-category">{book.category}</span>
                  <h3>{book.title}</h3>
                  <p>By {book.author}</p>

                  {/* Description removed from Home cards.
                      Full description is available through the info button. */}

                  {user ? (
                    <div className="book-actions">
                      <button
                        className="favorite-button"
                        onClick={() => toggleFavorite(book.id)}
                      >
                        {isFavorite(book.id) ? "♥ Saved" : "♡ Favorite"}
                      </button>

                      <button
                        className="reserve-button"
                        onClick={() => addReservation(book)}
                      >
                        Reserve
                      </button>

                      <button
                        className="book-info-button"
                        type="button"
                        title="Book details"
                        aria-label={`More information about ${book.title}`}
                        onClick={() => setInfoBook(book)}
                      >
                        i
                      </button>
                    </div>
                  ) : (
                    <div className="book-actions">
                      <Link
                        className="reserve-button guest-login-link"
                        to="/login"
                      >
                        Login to reserve
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

        {!publicBooksLoading && !publicBooksError &&
          filteredBooks.length === 0 && (
            <p className="empty-message">
              No books found. Books added by the librarian will appear here.
            </p>
          )}
      </div>

      <BookInfoModal
        book={infoBook}
        onClose={() => setInfoBook(null)}
      />
    </>
  );

  if (embedded) {
    return <section className="embedded-explore">{content}</section>;
  }

  return (
    <PageLayout
      title="Explore Books"
      subtitle="Discover your next favorite book."
      user={user}
      onLogout={onLogout}
      darkMode={darkMode}
      onToggleDarkMode={onToggleDarkMode}
    >
      {content}
    </PageLayout>
  );
}

// BOOK EDITOR - EDIT BOOK AND UPLOAD COVER FROM DEVICE

export function BookEditor({ initialBook, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: initialBook?.title || "",
    author: initialBook?.author || "",
    category: initialBook?.category || "Programming",
    description: initialBook?.description || "",
    imageUrl: initialBook?.imageUrl || ""
  });

  const [saving, setSaving] = useState(false);

  const handleImageUpload = event => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please choose a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Please choose an image smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setForm(current => ({
        ...current,
        imageUrl: String(reader.result || "")
      }));
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = async event => {
    event.preventDefault();

    if (typeof onSave !== "function") {
      alert("Book editing is not connected yet. Please check the App.jsx handlers.");
      return;
    }

    try {
      setSaving(true);
      await onSave({ ...initialBook, ...form });
      onCancel?.();
    } catch (error) {
      console.error("Error editing book:", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="book-editor-form" onSubmit={handleSubmit}>
      <label>Book Title</label>
      <input
        value={form.title}
        onChange={e => setForm({ ...form, title: e.target.value })}
        required
      />

      <label>Author</label>
      <input
        value={form.author}
        onChange={e => setForm({ ...form, author: e.target.value })}
        required
      />

      <label>Category</label>
      <select
        value={form.category}
        onChange={e => setForm({ ...form, category: e.target.value })}
        required
      >
        {!BOOK_CATEGORIES.includes(form.category) && (
          <option value={form.category}>{form.category}</option>
        )}

        {BOOK_CATEGORIES.map(item => (
          <option key={item} value={item}>{item}</option>
        ))}
      </select>

      <label>Image URL</label>
      <input
        value={form.imageUrl.startsWith("data:") ? "" : form.imageUrl}
        onChange={e => setForm({ ...form, imageUrl: e.target.value })}
        placeholder="https://example.com/book-cover.jpg"
      />

      <label>Or Upload Cover From Device</label>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleImageUpload}
      />

      {form.imageUrl && (
        <div className="book-editor-cover-preview">
          <img src={form.imageUrl} alt="Book cover preview" />

          <button
            type="button"
            onClick={() =>
              setForm(current => ({ ...current, imageUrl: "" }))
            }
          >
            Remove Cover
          </button>
        </div>
      )}

      <label>Description</label>
      <textarea
        value={form.description}
        onChange={e => setForm({ ...form, description: e.target.value })}
        rows="3"
      />

      <div className="managed-book-actions">
        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>

        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

// RESERVATIONS

export function Reservations({
  user,
  reservations,
  cancelReservation,
  borrowBook,
  onLogout,
  darkMode,
  onToggleDarkMode
}) {
  return (
    <PageLayout
      title="My Reservations"
      subtitle="Manage your book reservations."
      user={user}
      onLogout={onLogout}
      darkMode={darkMode}
      onToggleDarkMode={onToggleDarkMode}
    >
      <div className="library-list">
        {reservations.length === 0 ? (
          <p className="empty-message">
            You don't have any reservations yet.
          </p>
        ) : (
          reservations.map(item => (
            <div className="library-list-card" key={item.id}>
              <div>
                <h3>{item.title}</h3>
                <p>{item.author}</p>
                <p>Reservation Date: {item.reservationDate}</p>

                {user.role === "librarian" && (
                  <p>Reserved By: {item.userName}</p>
                )}

                <span className={`status-badge ${item.status.toLowerCase()}`}>
                  {item.status}
                </span>
              </div>

              <div className="list-actions">
                {user.role === "librarian" && item.status === "Pending" && (
                  <button
                    className="reserve-button"
                    onClick={() => borrowBook(item)}
                  >
                    Approve & Borrow
                  </button>
                )}

                {item.status === "Pending" && user.role === "student" && (
                  <button
                    className="cancel-button"
                    onClick={() => cancelReservation(item.id)}
                  >
                    Cancel Reservation
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </PageLayout>
  );
}

// BORROWINGS

export function Borrowings({
  user,
  borrowings = [],
  returnBook,
  submitReview,
  onLogout,
  darkMode,
  onToggleDarkMode
}) {
  const [ratings, setRatings] = useState({});
  const [comments, setComments] = useState({});
  const [savingId, setSavingId] = useState("");
  const [openReviewId, setOpenReviewId] = useState("");

  const handleReview = async (event, item) => {
    event.preventDefault();

    if (!ratings[item.id]) {
      alert("Please choose a rating.");
      return;
    }

    if (!comments[item.id]?.trim()) {
      alert("Please write a comment.");
      return;
    }

    try {
      setSavingId(item.id);

      await submitReview(item.id, {
        rating: Number(ratings[item.id]),
        comment: comments[item.id].trim()
      });

      setOpenReviewId("");
    } finally {
      setSavingId("");
    }
  };

  return (
    <PageLayout
      title="My Borrowings"
      subtitle="Track your borrowed books and review returned books."
      user={user}
      onLogout={onLogout}
      darkMode={darkMode}
      onToggleDarkMode={onToggleDarkMode}
    >
      <div className="library-list">
        {borrowings.length === 0 ? (
          <p className="empty-message">No borrowed books yet.</p>
        ) : (
          borrowings.map(item => (
            <div className="library-list-card" key={item.id}>
              <div className="borrowing-details">
                <h3>{item.title}</h3>
                <p>{item.author}</p>
                <p>Borrow Date: {item.borrowDate}</p>

                {user.role === "librarian" && (
                  <p>Borrowed By: {item.userName}</p>
                )}

                {item.returnDate && <p>Return Date: {item.returnDate}</p>}

                <span className={`status-badge ${item.status.toLowerCase()}`}>
                  {item.status}
                </span>

                {item.review?.rating ? (
                  <div className="book-review-display">
                    <strong>
                      {user.role === "student" ? "Your review" : "Student review"}:{" "}
                      {Number(item.review.rating).toFixed(1)} / 5.0
                    </strong>
                    <p>{item.review.comment}</p>
                  </div>
                ) : null}
              </div>

              {user.role === "student" &&
                item.status === "Returned" &&
                !item.review?.rating && (
                  <div className="review-action-area">
                    <button
                      type="button"
                      className="review-toggle-button"
                      aria-expanded={openReviewId === item.id}
                      onClick={() =>
                        setOpenReviewId(
                          openReviewId === item.id ? "" : item.id
                        )
                      }
                    >
                      {openReviewId === item.id ? "Close Review" : "Review"}
                    </button>

                    {openReviewId === item.id && (
                      <form
                        className="book-review-form"
                        onSubmit={event => handleReview(event, item)}
                      >
                        <h4>Review this book</h4>

                        <label htmlFor={`rating-${item.id}`}>Rating</label>
                        <select
                          id={`rating-${item.id}`}
                          value={ratings[item.id] || ""}
                          onChange={event =>
                            setRatings(prev => ({
                              ...prev,
                              [item.id]: event.target.value
                            }))
                          }
                          required
                        >
                          <option value="">Choose rating</option>
                          {[5, 4, 3, 2, 1].map(value => (
                            <option key={value} value={value}>
                              {value.toFixed(1)}
                            </option>
                          ))}
                        </select>

                        <label htmlFor={`comment-${item.id}`}>Your comment</label>
                        <textarea
                          id={`comment-${item.id}`}
                          rows="3"
                          maxLength="1000"
                          placeholder="Write your review..."
                          value={comments[item.id] || ""}
                          onChange={event =>
                            setComments(prev => ({
                              ...prev,
                              [item.id]: event.target.value
                            }))
                          }
                          required
                        />

                        <button
                          className="reserve-button"
                          type="submit"
                          disabled={savingId === item.id}
                        >
                          {savingId === item.id ? "Submitting..." : "Submit Review"}
                        </button>
                      </form>
                    )}
                  </div>
                )}

              {user.role === "librarian" && item.status === "Borrowed" && (
                <button
                  className="reserve-button"
                  onClick={() => returnBook(item.id)}
                >
                  Mark as Returned
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </PageLayout>
  );
}

// FAVORITES

export function Favorites({
  user,
  books,
  favorites,
  toggleFavorite,
  addReservation,
  onLogout,
  darkMode,
  onToggleDarkMode
}) {
  const [infoBook, setInfoBook] = useState(null);

  const favoriteBooks = books.filter(book =>
    favorites.some(item => item.bookId === book.id)
  );

  return (
    <PageLayout
      title="My Favorites"
      subtitle="Your personal collection of favorite books."
      user={user}
      onLogout={onLogout}
      darkMode={darkMode}
      onToggleDarkMode={onToggleDarkMode}
    >
      <div className="library-book-grid">
        {favoriteBooks.length === 0 ? (
          <p className="empty-message">
            You haven't added any favorites yet.
          </p>
        ) : (
          favoriteBooks.map(book => (
            <div className="library-book-card" key={book.id}>
              <div className="library-book-cover">
                {(book.imageUrl || book.coverImage || book.image) ? (
                  <img
                    src={book.imageUrl || book.coverImage || book.image}
                    alt={`${book.title} cover`}
                  />
                ) : (
                  <span>No Cover Image</span>
                )}
              </div>

              <div className="library-book-info">
                <span className="library-category">{book.category}</span>
                <h3>{book.title}</h3>
                <p>By {book.author}</p>

                <div className="book-actions">
                  <button
                    className="favorite-button"
                    onClick={() => toggleFavorite(book.id)}
                  >
                    ♥ Remove
                  </button>

                  <button
                    className="reserve-button"
                    onClick={() => addReservation(book)}
                  >
                    Reserve
                  </button>

                  <button
                    className="book-info-button"
                    type="button"
                    title="Book details"
                    aria-label={`More information about ${book.title}`}
                    onClick={() => setInfoBook(book)}
                  >
                    i
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <BookInfoModal
        book={infoBook}
        onClose={() => setInfoBook(null)}
      />
    </PageLayout>
  );
}