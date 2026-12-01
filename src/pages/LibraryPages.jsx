import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import "./LibraryPages.css";


function PageLayout({ title, subtitle, user, onLogout, children }) {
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
            <div className="small-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {children}

      </main>
    </div>
  );
}




export function ExploreBooks({
  user,
  books,
  favorites,
  toggleFavorite,
  addReservation,
  onLogout
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const categories = [
    "All",
    ...new Set(books.map(book => book.category))
  ];

  const filteredBooks = books.filter(book => {
    const matchesSearch =
      book.title.toLowerCase().includes(search.toLowerCase()) ||
      book.author.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || book.category === category;

    return matchesSearch && matchesCategory;
  });

  const isFavorite = (bookId) =>
    favorites.some(item => item.bookId === bookId);

  return (
    <PageLayout
      title="Explore Books"
      subtitle="Discover your next favorite book."
      user={user}
      onLogout={onLogout}
    >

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
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

      </div>


      <div className="library-book-grid">

        {filteredBooks.map(book => (

          <div className="library-book-card" key={book.id}>

            <div className="library-book-cover">
              📖
            </div>

            <div className="library-book-info">

              <span className="library-category">
                {book.category}
              </span>

              <h3>{book.title}</h3>

              <p>By {book.author}</p>

              <p className="book-description">
                {book.description}
              </p>

              <p className={`book-availability ${book.available ? "available" : "unavailable"}`} aria-live="polite">
                {book.available ? "Available" : "Currently borrowed"}
              </p>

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
                  disabled={!book.available}
                  title={!book.available ? "This book is currently unavailable" : "Reserve this book"}
                >
                  {book.available ? "Reserve" : "Unavailable"}
                </button>

              </div>

            </div>

          </div>

        ))}

        {filteredBooks.length === 0 && (
          <p className="empty-message">No books found.</p>
        )}

      </div>

    </PageLayout>
  );
}


// RESERVATIONS

export function Reservations({
  user,
  reservations,
  cancelReservation,
  borrowBook,
  onLogout
}) {
  return (
    <PageLayout
      title={user.role === "librarian" ? "All Reservations" : "My Reservations"}
      subtitle={user.role === "librarian" ? "Review and approve student reservations." : "Manage your book reservations."}
      user={user}
      onLogout={onLogout}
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
  borrowings,
  returnBook,
  onLogout
}) {
  return (
    <PageLayout
      title={user.role === "librarian" ? "All Borrowings" : "My Borrowings"}
      subtitle={user.role === "librarian" ? "Track and manage borrowed books." : "Track your borrowed books."}
      user={user}
      onLogout={onLogout}
    >

      <div className="library-list">

        {borrowings.length === 0 ? (
          <p className="empty-message">
            No borrowed books yet.
          </p>
        ) : (

          borrowings.map(item => (

            <div className="library-list-card" key={item.id}>

              <div>
                <h3>{item.title}</h3>
                <p>{item.author}</p>
                <p>Borrow Date: {item.borrowDate}</p>

                {user.role === "librarian" && (
                  <p>Borrowed By: {item.userName}</p>
                )}

                {item.returnDate && (
                  <p>Return Date: {item.returnDate}</p>
                )}

                <span className={`status-badge ${item.status.toLowerCase()}`}>
                  {item.status}
                </span>
              </div>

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
  onLogout
}) {
  const favoriteBooks = books.filter(book =>
    favorites.some(item => item.bookId === book.id)
  );

  return (
    <PageLayout
      title="My Favorites"
      subtitle="Your personal collection of favorite books."
      user={user}
      onLogout={onLogout}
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
                📖
              </div>

              <div className="library-book-info">

                <span className="library-category">
                  {book.category}
                </span>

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
                    disabled={!book.available}
                    title={!book.available ? "This book is currently unavailable" : "Reserve this book"}
                  >
                    {book.available ? "Reserve" : "Unavailable"}
                  </button>

                </div>

              </div>

            </div>

          ))

        )}

      </div>

    </PageLayout>
  );
}
