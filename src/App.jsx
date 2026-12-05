import React, { useState, useEffect, useCallback } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import "./App.css";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import {
  ExploreBooks,
  Reservations,
  Borrowings,
  Favorites,
} from "./pages/LibraryPages";
import { api } from "./services/api";

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("smartLibraryTheme") === "dark"
  );

  useEffect(() => {
    document.body.classList.toggle("dark-mode", darkMode);
    localStorage.setItem("smartLibraryTheme", darkMode ? "dark" : "light");
  }, [darkMode]);
  const [isRegister, setIsRegister] = useState(false);
  const [message, setMessage] = useState("");
  const [isCheckingSession, setIsCheckingSession] = useState(() =>
    Boolean(localStorage.getItem("smartLibraryToken")),
  );

  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    department: "",
  });

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [books, setBooks] = useState([]);
  const [myBooks, setMyBooks] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [borrowings, setBorrowings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadLibraryData = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.getLibraryData();
      setBooks(data.books || []);
      setMyBooks(data.myBooks || []);
      setFavorites(data.favorites || []);
      setReservations(data.reservations || []);
      setBorrowings(data.borrowings || []);
    } catch (error) {
      console.error("Library loading error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("smartLibraryToken");
      if (!token) {
        setIsCheckingSession(false);
        return;
      }

      try {
        const data = await api.getCurrentUser();
        setCurrentUser(data.user);
        await loadLibraryData();
      } catch (error) {
        console.error("Session restoration failed:", error);
        localStorage.removeItem("smartLibraryToken");
        setCurrentUser(null);
      } finally {
        setIsCheckingSession(false);
      }
    };

    restoreSession();
  }, [loadLibraryData]);

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "role" ? { department: "" } : {}),
    }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const data = await api.register({
        name: registerData.name,
        email: registerData.email,
        password: registerData.password,
        role: registerData.role,
        department: registerData.department,
      });

      setMessage(data.message || "Account created successfully!");
      setLoginData({
        email: registerData.email,
        password: "",
      });

      setRegisterData({
        name: "",
        email: "",
        password: "",
        role: "student",
        department: "",
      });

      setIsRegister(false);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleLoginChange = (e) => {
    setLoginData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const data = await api.login(loginData);
      localStorage.setItem("smartLibraryToken", data.token);
      setCurrentUser(data.user);
      await loadLibraryData();

      setLoginData({
        email: "",
        password: "",
      });

      setMessage("");
    } catch (error) {
      localStorage.removeItem("smartLibraryToken");
      setCurrentUser(null);
      setMessage(error.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("smartLibraryToken");
    setCurrentUser(null);
    setBooks([]);
    setMyBooks([]);
    setFavorites([]);
    setReservations([]);
    setBorrowings([]);

    setLoginData({
      email: "",
      password: "",
    });

    setMessage("");
    setIsRegister(false);
  };

  const handleUpdateProfile = async (updatedUser) => {
    try {
      const data = await api.updateProfile(updatedUser);
      setCurrentUser(data.user);
      alert(data.message || "Profile updated successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  // ADD BOOK
  const handleAddBook = async (book) => {
    if (currentUser?.role !== "librarian") {
      alert("Only librarians can add books.");
      return;
    }

    try {
      const data = await api.addBook(book);
      await loadLibraryData();
      alert(data.message || "Book added successfully!");
    } catch (error) {
      alert(error.message || "Failed to add book.");
      throw error;
    }
  };

  // UPDATE BOOK
  const handleUpdateBook = async (book) => {
    try {
      const data = await api.updateBook(book.id, book);
      await loadLibraryData();
      alert(data.message || "Book updated successfully!");
    } catch (error) {
      alert(error.message || "Could not update book.");
      throw error;
    }
  };

  // DELETE BOOK
  const handleDeleteBook = async (bookId) => {
    if (!window.confirm("Are you sure you want to delete this book?")) {
      return;
    }

    try {
      const data = await api.deleteBook(bookId);
      await loadLibraryData();
      alert(data.message || "Book deleted successfully!");
    } catch (error) {
      alert(error.message || "Could not delete book.");
    }
  };

  const toggleFavorite = async (bookId) => {
    try {
      await api.toggleFavorite(bookId);
      await loadLibraryData();
    } catch (error) {
      alert(error.message);
    }
  };

  const addReservation = async (book) => {
    try {
      const data = await api.addReservation(book.id);
      await loadLibraryData();
      alert(data.message || "Book reserved successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  const cancelReservation = async (reservationId) => {
    try {
      const data = await api.cancelReservation(reservationId);
      await loadLibraryData();
      alert(data.message || "Reservation cancelled.");
    } catch (error) {
      alert(error.message);
    }
  };

  const borrowBook = async (reservation) => {
    if (currentUser?.role !== "librarian") {
      alert("Only librarians can approve reservations.");
      return;
    }

    try {
      const data = await api.approveReservation(reservation.id);
      await loadLibraryData();
      alert(data.message || "Borrowing approved!");
    } catch (error) {
      alert(error.message);
    }
  };

  const returnBook = async (borrowingId) => {
    if (currentUser?.role !== "librarian") {
      alert("Only librarians can return books.");
      return;
    }

    try {
      const data = await api.returnBook(borrowingId);
      await loadLibraryData();
      alert(data.message || "Book returned successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  // SUBMIT BOOK REVIEW
  const handleSubmitReview = async (borrowingId, review) => {
    try {
      const data = await api.submitReview(borrowingId, review);
      await loadLibraryData();
      alert(data.message || "Review submitted successfully!");
    } catch (error) {
      alert(error.message || "Could not submit review.");
      throw error;
    }
  };

  const sharedProps = {
    user: currentUser,
    darkMode,
    onToggleDarkMode: () => setDarkMode((current) => !current),
    books,
    myBooks,
    favorites,
    reservations,
    borrowings,
    isLoading,
    toggleFavorite,
    addReservation,
    cancelReservation,
    borrowBook,
    returnBook,
    submitReview: handleSubmitReview,
    onAddBook: handleAddBook,
    onSaveBook: handleUpdateBook,
    onDeleteBook: handleDeleteBook,
    onLogout: handleLogout,
  };

  const protectedPage = (component) => {
    if (isCheckingSession) {
      return <div className="loading-message">Checking session...</div>;
    }

    return currentUser ? component : <Navigate to="/" replace />;
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            isCheckingSession ? (
              <div className="loading-message">Loading...</div>
            ) : currentUser ? (
              <Navigate to="/home" replace />
            ) : (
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
                      {/* LOGIN PAGE */}
                      <div className="page-face front-page">
                        <div className="form-content">
                          <h1>Welcome Back</h1>
                          <p className="subtitle">Login to your account</p>

                          <form onSubmit={handleLogin}>
                            <label>Email Address</label>
                            <input
                              type="email"
                              name="email"
                              value={loginData.email}
                              onChange={handleLoginChange}
                              required
                            />

                            <label>Password</label>
                            <input
                              type="password"
                              name="password"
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

                      {/* REGISTER PAGE */}
                      <div className="page-face back-page">
                        <div className="form-content">
                          <h1>Create Account</h1>
                          <p className="subtitle">Join Smart Library</p>

                          <form onSubmit={handleRegister}>
                            <label>Full Name</label>
                            <input
                              name="name"
                              value={registerData.name}
                              onChange={handleRegisterChange}
                              required
                            />

                            <label>Email Address</label>
                            <input
                              type="email"
                              name="email"
                              value={registerData.email}
                              onChange={handleRegisterChange}
                              required
                            />

                            <label>Password</label>
                            <input
                              type="password"
                              name="password"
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
                                  <option value="">Select Department</option>
                                  <option value="Computer Science">
                                    Computer Science
                                  </option>
                                  <option value="Information Systems">
                                    Information Systems
                                  </option>
                                  <option value="Information Technology">
                                    Information Technology
                                  </option>
                                  <option value="Artificial Intelligence">
                                    Artificial Intelligence
                                  </option>
                                  <option value="Business">Business</option>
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
            )
          }
        />

        <Route
          path="/home"
          element={protectedPage(<Home {...sharedProps} />)}
        />

        <Route
          path="/explore"
          element={protectedPage(<ExploreBooks {...sharedProps} />)}
        />

        <Route
          path="/reservations"
          element={protectedPage(<Reservations {...sharedProps} />)}
        />

        <Route
          path="/borrowings"
          element={protectedPage(<Borrowings {...sharedProps} />)}
        />

        <Route
          path="/favorites"
          element={protectedPage(<Favorites {...sharedProps} />)}
        />

        <Route
          path="/profile"
          element={protectedPage(
            <Profile {...sharedProps} onUpdate={handleUpdateProfile} />,
          )}
        />

        <Route
          path="*"
          element={<Navigate to={currentUser ? "/home" : "/"} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;