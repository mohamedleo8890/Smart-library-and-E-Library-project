import React from "react";
import Sidebar from "../components/Sidebar";
import "./Home.css";

export default function Home({ user, onLogout }) {

  const featuredBooks = [
    {
      id: 1,
      title: "Clean Code",
      author: "Robert C. Martin",
      category: "Programming",
      color: "book-blue"
    },
    {
      id: 2,
      title: "Atomic Habits",
      author: "James Clear",
      category: "Self Development",
      color: "book-orange"
    },
    {
      id: 3,
      title: "The Psychology of Money",
      author: "Morgan Housel",
      category: "Finance",
      color: "book-green"
    }
  ];

  const categories = [
    "Programming",
    "Science",
    "History",
    "Business",
    "Literature",
    "Self Development"
  ];

  return (
    <div className="home-layout">

      <Sidebar onLogout={onLogout} />

      <main className="home-container">

        {/* HEADER */}

        <header className="home-header">
          <div>
            <h1>Welcome to Smart Library </h1>
            <p>Your knowledge journey starts here.</p>
          </div>

          <div className="top-user">
            <div className="small-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* WELCOME BANNER */}

        <section className="welcome-banner">
          <div>
            <h2>Discover. Read. Learn.</h2>

            <p>
              Explore thousands of books and discover
              something new every day.
            </p>

            <button>Explore Books</button>
          </div>

          <div className="banner-icon">
            📚
          </div>
        </section>

        {/* STATISTICS */}

        <section className="home-stats">

          <div className="stat-card">
            <span>📚</span>
            <h3>1,250</h3>
            <p>Total Books</p>
          </div>

          <div className="stat-card">
            <span>📖</span>
            <h3>320</h3>
            <p>Borrowed Books</p>
          </div>

          <div className="stat-card">
            <span>📅</span>
            <h3>45</h3>
            <p>Reservations</p>
          </div>

          <div className="stat-card">
            <span>👥</span>
            <h3>850</h3>
            <p>Library Members</p>
          </div>

        </section>

        {/* FEATURED BOOKS */}

        <section className="home-section">

          <div className="section-header">
            <h2>Featured Books</h2>
            <button>View All →</button>
          </div>

          <div className="featured-books">

            {featuredBooks.map((book) => (

              <div className="featured-card" key={book.id}>

                <div className={`book-cover ${book.color}`}>
                  📖
                </div>

                <div className="book-info">
                  <h3>{book.title}</h3>
                  <p>{book.author}</p>
                  <span>{book.category}</span>
                </div>

                <button className="details-btn">
                  View Details
                </button>

              </div>

            ))}

          </div>

        </section>

        {/* CATEGORIES */}

        <section className="home-section">

          <div className="section-header">
            <h2>Browse Categories</h2>
          </div>

          <div className="categories-container">

            {categories.map((category, index) => (

              <div className="category-card" key={index}>
                <span>📚</span>
                <h3>{category}</h3>
              </div>

            ))}

          </div>

        </section>

        {/* RECENTLY ADDED */}

        <section className="home-section recent-section">

          <div className="section-header">
            <h2>Recently Added</h2>
            <button>View All →</button>
          </div>

          <div className="recent-book">
            <span>📘</span>

            <div>
              <h3>Introduction to Computer Science</h3>
              <p>Added recently • Programming</p>
            </div>
          </div>

          <div className="recent-book">
            <span>📗</span>

            <div>
              <h3>Artificial Intelligence</h3>
              <p>Added recently • Technology</p>
            </div>
          </div>

        </section>

      </main>

    </div>
  );
}