import React, { useState, useEffect, useCallback } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import { ExploreBooks, Reservations, Borrowings, Favorites } from "./pages/LibraryPages";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("smartLibraryToken");
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}

function App() {
  const [currentUser, setCurrentUser] = useState(() => localStorage.getItem("smartLibraryToken") ? JSON.parse(localStorage.getItem("smartLibrarySession") || "null") : null);
  const [isRegister, setIsRegister] = useState(false);
  const [message, setMessage] = useState("");
  const [registerData, setRegisterData] = useState({ name: "", email: "", password: "", role: "student", department: "" });
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [books, setBooks] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [borrowings, setBorrowings] = useState([]);

  const loadLibraryData = useCallback(async () => {
    const data = await apiRequest("/library/data");
    setBooks(data.books || []);
    setFavorites(data.favorites || []);
    setReservations(data.reservations || []);
    setBorrowings(data.borrowings || []);
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    loadLibraryData().catch(error => {
      setMessage(error.message);
      if (error.message.toLowerCase().includes("session")) handleLogout();
    });
  }, [currentUser, loadLibraryData]);

  const handleRegisterChange = e => {
    const { name, value } = e.target;
    setRegisterData(prev => ({ ...prev, [name]: value, ...(name === "role" ? { department: "" } : {}) }));
  };

  const handleRegister = async e => {
    e.preventDefault();
    setMessage("");
    try {
      const result = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(registerData)
      });
      setMessage(result.message || "Account created successfully!");
      setLoginData({ email: registerData.email, password: "" });
      setRegisterData({ name: "", email: "", password: "", role: "student", department: "" });
      setIsRegister(false);
    } catch (error) { setMessage(error.message); }
  };

  const handleLoginChange = e => setLoginData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleLogin = async e => {
    e.preventDefault();
    setMessage("");
    try {
      const result = await apiRequest("/auth/login", { method: "POST", body: JSON.stringify(loginData) });
      localStorage.setItem("smartLibraryToken", result.token);
      localStorage.setItem("smartLibrarySession", JSON.stringify(result.user));
      setCurrentUser(result.user);
      setMessage("");
    } catch (error) { setMessage(error.message); }
  };

  function handleLogout() {
    localStorage.removeItem("smartLibraryToken");
    localStorage.removeItem("smartLibrarySession");
    setCurrentUser(null);
    setBooks([]); setFavorites([]); setReservations([]); setBorrowings([]);
    setLoginData({ email: "", password: "" });
    setMessage(""); setIsRegister(false);
  }

  const handleUpdateProfile = async updatedUser => {
    try {
      const result = await apiRequest("/auth/profile", { method: "PUT", body: JSON.stringify(updatedUser) });
      setCurrentUser(result.user);
      localStorage.setItem("smartLibrarySession", JSON.stringify(result.user));
      return result.user;
    } catch (error) { alert(error.message); throw error; }
  };


  const handleAddBook = async bookData => {
    try {
      await apiRequest("/library/books", {
        method: "POST",
        body: JSON.stringify(bookData)
      });
      await loadLibraryData();
    } catch (error) {
      alert(error.message);
      throw error;
    }
  };

  const handleSaveBook = async updatedBook => {
    try {
      await apiRequest(`/library/books/${updatedBook.id}`, {
        method: "PUT",
        body: JSON.stringify({
          title: updatedBook.title,
          author: updatedBook.author,
          category: updatedBook.category,
          description: updatedBook.description || "",
          imageUrl: updatedBook.imageUrl || ""
        })
      });
      await loadLibraryData();
    } catch (error) { alert(error.message); throw error; }
  };

  const handleDeleteBook = async bookId => {
    if (!window.confirm("Are you sure you want to delete this book?")) return;
    try {
      await apiRequest(`/library/books/${bookId}`, { method: "DELETE" });
      await loadLibraryData();
    } catch (error) { alert(error.message); }
  };

  const toggleFavorite = async bookId => {
    try { await apiRequest(`/library/favorites/${bookId}`, { method: "POST" }); await loadLibraryData(); }
    catch (error) { alert(error.message); }
  };

  const addReservation = async book => {
    try { const result = await apiRequest(`/library/reservations/${book.id}`, { method: "POST" }); await loadLibraryData(); alert(result.message); }
    catch (error) { alert(error.message); }
  };

  const cancelReservation = async reservationId => {
    try { await apiRequest(`/library/reservations/${reservationId}`, { method: "DELETE" }); await loadLibraryData(); }
    catch (error) { alert(error.message); }
  };

  const borrowBook = async reservation => {
    if (currentUser.role !== "librarian") return;
    try { await apiRequest(`/library/reservations/${reservation.id}/approve`, { method: "POST" }); await loadLibraryData(); }
    catch (error) { alert(error.message); }
  };

  const returnBook = async borrowingId => {
    try { await apiRequest(`/library/borrowings/${borrowingId}/return`, { method: "PATCH" }); await loadLibraryData(); }
    catch (error) { alert(error.message); }
  };

  const submitReview = async (borrowingId, review) => {
    try {
      const result = await apiRequest(`/library/borrowings/${borrowingId}/review`, {
        method: "POST",
        body: JSON.stringify(review)
      });
      await loadLibraryData();
      alert(result.message || "Review submitted successfully.");
    } catch (error) {
      alert(error.message);
      throw error;
    }
  };

  const currentUserId = currentUser?._id || currentUser?.id;
  const myBooks = books.filter(book => {
    const ownerId = book.createdBy?._id || book.createdBy?.id || book.createdBy;
    return currentUserId && ownerId && String(ownerId) === String(currentUserId);
  });

  const sharedProps = {
    user: currentUser, books, favorites, reservations, borrowings, myBooks, submitReview,
    toggleFavorite, addReservation, cancelReservation, borrowBook, returnBook,
    onSaveBook: handleSaveBook, onDeleteBook: handleDeleteBook, onAddBook: handleAddBook,
    onLogout: handleLogout
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={currentUser ? <Navigate to="/home" replace /> : (
          <div className="app">
            <div className="background-circle circle-one"></div><div className="background-circle circle-two"></div>
            <div className="book-container"><div className="book">
              <div className="left-page"><div className="library-logo">📚</div><h2>Smart Library</h2><p>Your knowledge journey starts here.</p><div className="left-decoration"><span></span><span></span><span></span></div><small>Discover. Read. Learn.</small></div>
              <div className="right-page-background"></div>
              <div className={`flip-page ${isRegister ? "flipped" : ""}`}>
                <div className="page-face front-page"><div className="form-content">
                  <h1>Welcome Back</h1><p className="subtitle">Login to your account</p>
                  <form onSubmit={handleLogin}>
                    <label>Email Address</label><input type="email" name="email" value={loginData.email} onChange={handleLoginChange} required />
                    <label>Password</label><input type="password" name="password" value={loginData.password} onChange={handleLoginChange} required />
                    <button type="submit" className="main-btn">Login</button>
                  </form>
                  <p className="switch-text">Don't have an account?</p>
                  <button className="switch-btn" type="button" onClick={() => { setMessage(""); setIsRegister(true); }}>Create Account →</button>
                  {message && !isRegister && <small className="message">{message}</small>}
                </div></div>
                <div className="page-face back-page"><div className="form-content">
                  <h1>Create Account</h1><p className="subtitle">Join Smart Library</p>
                  <form onSubmit={handleRegister}>
                    <label>Full Name</label><input name="name" value={registerData.name} onChange={handleRegisterChange} required />
                    <label>Email Address</label><input type="email" name="email" value={registerData.email} onChange={handleRegisterChange} required />
                    <label>Password</label><input type="password" name="password" value={registerData.password} onChange={handleRegisterChange} minLength="6" required />
                    <label>Account Type</label><select name="role" value={registerData.role} onChange={handleRegisterChange} required><option value="student">Student</option><option value="librarian">Librarian</option></select>
                    {registerData.role === "student" && <><label>Department</label><select name="department" value={registerData.department} onChange={handleRegisterChange} required><option value="">Select Department</option><option value="Computer Science">Computer Science</option><option value="Information Systems">Information Systems</option><option value="Information Technology">Information Technology</option><option value="Artificial Intelligence">Artificial Intelligence</option><option value="Business">Business</option><option value="Other">Other</option></select></>}
                    <button type="submit" className="main-btn">Register</button>
                  </form>
                  <p className="switch-text">Already have an account?</p>
                  <button className="switch-btn" type="button" onClick={() => { setMessage(""); setIsRegister(false); }}>← Back to Login</button>
                  {message && isRegister && <small className="message">{message}</small>}
                </div></div>
              </div>
            </div></div>
          </div>
        )} />
        <Route path="/home" element={currentUser ? <Home {...sharedProps} /> : <Navigate to="/" replace />} />
        <Route path="/explore" element={currentUser ? <ExploreBooks {...sharedProps} /> : <Navigate to="/" replace />} />
        <Route path="/reservations" element={currentUser ? <Reservations {...sharedProps} /> : <Navigate to="/" replace />} />
        <Route path="/borrowings" element={currentUser ? <Borrowings {...sharedProps} /> : <Navigate to="/" replace />} />
        <Route path="/favorites" element={currentUser ? <Favorites {...sharedProps} /> : <Navigate to="/" replace />} />
        <Route path="/profile" element={currentUser ? <Profile {...sharedProps} onUpdate={handleUpdateProfile} /> : <Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to={currentUser ? "/home" : "/"} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
