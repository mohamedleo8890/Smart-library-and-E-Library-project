import React, { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import "./App.css";

import Home from "./pages/Home";
import Profile from "./pages/Profile";

import {
  ExploreBooks,
  Reservations,
  Borrowings,
  Favorites
} from "./pages/LibraryPages";


const initialBooks = [
  {
    id: 1,
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Programming",
    description: "A handbook of agile software craftsmanship.",
    available: true
  },
  {
    id: 2,
    title: "Atomic Habits",
    author: "James Clear",
    category: "Self Development",
    description: "An easy and proven way to build good habits.",
    available: true
  },
  {
    id: 3,
    title: "The Psychology of Money",
    author: "Morgan Housel",
    category: "Business",
    description: "Timeless lessons on wealth and happiness.",
    available: true
  },
  {
    id: 4,
    title: "Introduction to Computer Science",
    author: "John Smith",
    category: "Programming",
    description: "An introduction to computer science.",
    available: true
  },
  {
    id: 5,
    title: "Artificial Intelligence",
    author: "Stuart Russell",
    category: "Science",
    description: "A modern introduction to artificial intelligence.",
    available: true
  },
  {
    id: 6,
    title: "A Brief History of Time",
    author: "Stephen Hawking",
    category: "Science",
    description: "An exploration of space and time.",
    available: true
  }
];


function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    return JSON.parse(localStorage.getItem("smartLibrarySession") || "null");
  });

  const [isRegister, setIsRegister] = useState(false);
  const [message, setMessage] = useState("");

  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    department: ""
  });

  const [loginData, setLoginData] = useState({
    email: "",
    password: ""
  });

  // Shared library data

  const [books] = useState(() => {
    return JSON.parse(
      localStorage.getItem("smartLibraryBooks") || "null"
    ) || initialBooks;
  });

  const [favorites, setFavorites] = useState(() =>
    JSON.parse(localStorage.getItem("smartLibraryFavorites") || "[]")
  );

  const [reservations, setReservations] = useState(() =>
    JSON.parse(localStorage.getItem("smartLibraryReservations") || "[]")
  );

  const [borrowings, setBorrowings] = useState(() =>
    JSON.parse(localStorage.getItem("smartLibraryBorrowings") || "[]")
  );


  // Save shared data

  useEffect(() => {
    localStorage.setItem("smartLibraryBooks", JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem("smartLibraryFavorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("smartLibraryReservations", JSON.stringify(reservations));
  }, [reservations]);

  useEffect(() => {
    localStorage.setItem("smartLibraryBorrowings", JSON.stringify(borrowings));
  }, [borrowings]);


  // Registration

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;

    setRegisterData(prev => ({
      ...prev,
      [name]: value,
      ...(name === "role" ? { department: "" } : {})
    }));
  };


  const handleRegister = (e) => {
    e.preventDefault();

    const savedUser = JSON.parse(
      localStorage.getItem("smartLibraryUser") || "null"
    );

    if (savedUser && savedUser.email === registerData.email) {
      setMessage("This email is already registered!");
      return;
    }

    const newUser = {
      ...registerData,
      department:
        registerData.role === "student"
          ? registerData.department
          : "Library Administration",
      studentId:
        registerData.role === "student"
          ? "Not assigned"
          : "N/A",
      memberSince: new Date().toLocaleDateString()
    };

    localStorage.setItem(
      "smartLibraryUser",
      JSON.stringify(newUser)
    );

    setMessage("Account created successfully!");

    setLoginData({
      email: newUser.email,
      password: ""
    });

    setIsRegister(false);
  };


  // Login

  const handleLoginChange = (e) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value
    });
  };


  const handleLogin = (e) => {
    e.preventDefault();

    const savedUser = JSON.parse(
      localStorage.getItem("smartLibraryUser") || "null"
    );

    if (
      !savedUser ||
      savedUser.email !== loginData.email ||
      savedUser.password !== loginData.password
    ) {
      setMessage("Invalid email or password!");
      return;
    }

    setCurrentUser(savedUser);

    localStorage.setItem(
      "smartLibrarySession",
      JSON.stringify(savedUser)
    );

    setMessage("");
  };


  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("smartLibrarySession");

    setLoginData({
      email: "",
      password: ""
    });

    setMessage("");
    setIsRegister(false);
  };


  const handleUpdateProfile = (updatedUser) => {
    localStorage.setItem(
      "smartLibraryUser",
      JSON.stringify(updatedUser)
    );

    localStorage.setItem(
      "smartLibrarySession",
      JSON.stringify(updatedUser)
    );

    setCurrentUser(updatedUser);
  };


  // Favorites

  const toggleFavorite = (bookId) => {
    setFavorites(prev => {
      const exists = prev.some(
        item => item.bookId === bookId &&
                item.userEmail === currentUser.email
      );

      if (exists) {
        return prev.filter(
          item => !(
            item.bookId === bookId &&
            item.userEmail === currentUser.email
          )
        );
      }

      return [
        ...prev,
        {
          bookId,
          userEmail: currentUser.email,
          addedAt: new Date().toLocaleDateString()
        }
      ];
    });
  };


  // Reservations

  const addReservation = (book) => {
    const alreadyReserved = reservations.some(
      item =>
        item.bookId === book.id &&
        item.userEmail === currentUser.email &&
        item.status === "Pending"
    );

    const alreadyBorrowed = borrowings.some(
      item =>
        item.bookId === book.id &&
        item.userEmail === currentUser.email &&
        item.status === "Borrowed"
    );

    if (alreadyReserved || alreadyBorrowed) {
      alert("You already have this book reserved or borrowed.");
      return;
    }

    setReservations(prev => [
      ...prev,
      {
        id: Date.now(),
        bookId: book.id,
        title: book.title,
        author: book.author,
        userEmail: currentUser.email,
        userName: currentUser.name,
        reservationDate: new Date().toLocaleDateString(),
        status: "Pending"
      }
    ]);

    alert("Book reserved successfully!");
  };


  const cancelReservation = (reservationId) => {
    setReservations(prev =>
      prev.filter(item => item.id !== reservationId)
    );
  };


  // Borrowings

  const borrowBook = (reservation) => {
    if (currentUser.role !== "librarian") {
      return;
    }

    setBorrowings(prev => [
      ...prev,
      {
        id: Date.now(),
        bookId: reservation.bookId,
        title: reservation.title,
        author: reservation.author,
        userEmail: reservation.userEmail,
        userName: reservation.userName,
        borrowDate: new Date().toLocaleDateString(),
        status: "Borrowed"
      }
    ]);

    setReservations(prev =>
      prev.map(item =>
        item.id === reservation.id
          ? { ...item, status: "Approved" }
          : item
      )
    );
  };


  const returnBook = (borrowingId) => {
    setBorrowings(prev =>
      prev.map(item =>
        item.id === borrowingId
          ? {
              ...item,
              status: "Returned",
              returnDate: new Date().toLocaleDateString()
            }
          : item
      )
    );
  };


  // User-specific data

  const userFavorites = favorites.filter(
    item => item.userEmail === currentUser?.email
  );

  const userReservations = reservations.filter(
    item => item.userEmail === currentUser?.email
  );

  const userBorrowings = borrowings.filter(
    item => item.userEmail === currentUser?.email
  );


  const sharedProps = {
    user: currentUser,
    books,
    favorites: userFavorites,
    reservations: userReservations,
    borrowings: userBorrowings,
    toggleFavorite,
    addReservation,
    cancelReservation,
    borrowBook,
    returnBook,
    onLogout: handleLogout
  };


  return (
    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={
            currentUser
              ? <Navigate to="/home" replace />
              : (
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
                                    <option value="Computer Science">Computer Science</option>
                                    <option value="Information Systems">Information Systems</option>
                                    <option value="Information Technology">Information Technology</option>
                                    <option value="Artificial Intelligence">Artificial Intelligence</option>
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
          element={
            currentUser
              ? <Home {...sharedProps} />
              : <Navigate to="/" replace />
          }
        />

        <Route
          path="/explore"
          element={
            currentUser
              ? <ExploreBooks {...sharedProps} />
              : <Navigate to="/" replace />
          }
        />

        <Route
          path="/reservations"
          element={
            currentUser
              ? <Reservations {...sharedProps} />
              : <Navigate to="/" replace />
          }
        />

        <Route
          path="/borrowings"
          element={
            currentUser
              ? <Borrowings {...sharedProps} />
              : <Navigate to="/" replace />
          }
        />

        <Route
          path="/favorites"
          element={
            currentUser
              ? <Favorites {...sharedProps} />
              : <Navigate to="/" replace />
          }
        />

        <Route
          path="/profile"
          element={
            currentUser
              ? (
                <Profile
                  {...sharedProps}
                  onUpdate={handleUpdateProfile}
                />
              )
              : <Navigate to="/" replace />
          }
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