import React, { useState } from "react";

import "./App.css";

import Login from "./Login";
import Register from "./Register";
import Profile from "./Profile";

export default function App() {

  const [isRegister, setIsRegister] = useState(false);

  const [currentUser, setCurrentUser] = useState(null);

  const [message, setMessage] = useState("");

  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [loginData, setLoginData] = useState({
    email: "",
    password: ""
  });


  // REGISTER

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
      department: "Computer Science",
      studentId: "Not assigned",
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


  // LOGIN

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

    setMessage("");
  };


  // LOGOUT

  const handleLogout = () => {

    setCurrentUser(null);

    setLoginData({
      email: "",
      password: ""
    });

    setMessage("");

    setIsRegister(false);
  };


  // UPDATE PROFILE

  const handleUpdateProfile = (updatedUser) => {

    localStorage.setItem(
      "smartLibraryUser",
      JSON.stringify(updatedUser)
    );

    setCurrentUser(updatedUser);
  };


  // HANDLE REGISTER INPUTS

  const handleRegisterChange = (e) => {

    setRegisterData({
      ...registerData,
      [e.target.name]: e.target.value
    });
  };


  // HANDLE LOGIN INPUTS

  const handleLoginChange = (e) => {

    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value
    });
  };


  // SHOW PROFILE

  if (currentUser) {

    return (
      <Profile
        user={currentUser}
        onLogout={handleLogout}
        onUpdate={handleUpdateProfile}
      />
    );
  }


  // MAIN UI

  return (

    <div className="app">

      <div className="background-circle circle-one"></div>

      <div className="background-circle circle-two"></div>

      <div className="book-container">

        <div className="book">

          {/* LEFT PAGE */}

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


          {/* LOGIN AND REGISTER */}

          <div className={`flip-page ${isRegister ? "flipped" : ""}`}>

            <Login
              loginData={loginData}
              handleLoginChange={handleLoginChange}
              handleLogin={handleLogin}
              setIsRegister={setIsRegister}
              message={!isRegister ? message : ""}
            />

            <Register
              registerData={registerData}
              handleRegisterChange={handleRegisterChange}
              handleRegister={handleRegister}
              setIsRegister={setIsRegister}
              message={isRegister ? message : ""}
            />

          </div>

        </div>

      </div>

    </div>
  );
}