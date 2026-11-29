const express = require("express");
const router = express.Router();
const users = require("../data/usersStore");

// 1. تسجيل حساب جديد (Register)
router.post("/register", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields are required!" });
  }

  const exists = users.find((u) => u.email === email);
  if (exists) {
    return res.status(409).json({ message: "This email is already registered!" });
  }

  const newUser = {
    id: Date.now(),
    name,
    email,
    password,
    department: "Computer Science",
    studentId: "Not assigned",
    memberSince: new Date().toLocaleDateString()
  };

  users.push(newUser);

  const { password: _, ...safeUser } = newUser;
  return res.status(201).json({
    message: "Account created successfully!",
    user: safeUser
  });
});

// 2. تسجيل الدخول (Login)
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  const user = users.find(
    (u) => u.email === email && u.password === password
  );

  if (!user) {
    return res.status(401).json({ message: "Invalid email or password!" });
  }

  const { password: _, ...safeUser } = user;
  return res.status(200).json({
    message: "Login successful!",
    user: safeUser
  });
});

// 3. تحديث بيانات البروفايل (Profile)
router.put("/profile", (req, res) => {
  const { email, name, department, studentId } = req.body;

  const index = users.findIndex((u) => u.email === email);
  if (index === -1) {
    return res.status(404).json({ message: "User not found!" });
  }

  users[index] = {
    ...users[index],
    name: name ?? users[index].name,
    department: department ?? users[index].department,
    studentId: studentId ?? users[index].studentId
  };

  const { password: _, ...safeUser } = users[index];
  return res.status(200).json({
    message: "Profile updated successfully!",
    user: safeUser
  });
});

module.exports = router;