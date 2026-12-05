import React from "react";
import Sidebar, { ThemeToggle } from "../components/Sidebar";
import { ExploreBooks } from "./LibraryPages";
import "./Home.css";

export default function Home(props) {
  const { user, onLogout, darkMode, onToggleDarkMode } = props;

  return (
    <div className="home-layout">
      {/* SIDEBAR */}
      <Sidebar onLogout={onLogout} />

      <main className="home-container">
        {/* HEADER */}
        <header className="home-header">
          <div>
            <h1>Welcome to Smart Library</h1>
            <p>Your knowledge journey starts here.</p>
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

        {/* WELCOME BANNER */}
        <section className="welcome-banner">
          <div>
            <h2>Discover. Read. Learn.</h2>

            <p>
              Explore thousands of books and discover something new every day.
            </p>

            <button
              onClick={() =>
                document
                  .getElementById("home-explore-books")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Explore Books
            </button>
          </div>

          <div className="banner-icon">📚</div>
        </section>

        {/* EXPLORE BOOKS */}
        <div id="home-explore-books">
          <ExploreBooks {...props} embedded />
        </div>
      </main>
    </div>
  );
}
