import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./Sidebar.css";

export default function Sidebar({ onLogout }) {
  const navigate = useNavigate();

  const logout = () => {
    onLogout();
    navigate("/");
  };

  return (
    <aside className="main-sidebar">

      <h2 className="sidebar-brand">
        📚 SMART<br />LIBRARY
      </h2>

      <nav className="sidebar-menu">

        <NavLink to="/home">
          ⌂ <span>Home</span>
        </NavLink>

        <NavLink to="/explore">
          ⌕ <span>Explore Books</span>
        </NavLink>

        <NavLink to="/reservations">
          ▦ <span>My Reservations</span>
        </NavLink>

        <NavLink to="/borrowings">
          ▤ <span>My Borrowings</span>
        </NavLink>

        <NavLink to="/favorites">
          ♥ <span>Favorites</span>
        </NavLink>

        <NavLink to="/profile">
          ● <span>Profile</span>
        </NavLink>

      </nav>

      <button className="sidebar-logout" onClick={logout}>
        ↪ Logout
      </button>

    </aside>
  );
}