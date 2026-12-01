const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");
const router = express.Router();
const makeToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
router.post("/register", async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = "student",
      department = "",
    } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields are required!" });
    if (password.length < 6)
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters." });
    // Never allow public self-registration to grant librarian privileges.
    if (role === "librarian")
      return res.status(403).json({ message: "Librarian accounts must be created by the system administrator." });
    if (await User.findOne({ email: email.toLowerCase() }))
      return res
        .status(409)
        .json({ message: "This email is already registered!" });
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "student",
      department: department || "Not assigned",
      studentId: "Not assigned",
    });
    res
      .status(201)
      .json({ message: "Account created successfully!", user: user.toJSON() });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Registration failed.", error: error.message });
  }
});
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({
      email: (email || "").toLowerCase(),
    }).select("+password");
    if (!user || !(await bcrypt.compare(password || "", user.password)))
      return res.status(401).json({ message: "Invalid email or password!" });
    res.json({
      message: "Login successful!",
      token: makeToken(user),
      user: user.toJSON(),
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed.", error: error.message });
  }
});
router.get("/me", protect, (req, res) => res.json({ user: req.user.toJSON() }));
router.put("/profile", protect, async (req, res) => {
  try {
    ["name", "department", "studentId", "phone"].forEach((field) => {
      if (req.body[field] !== undefined) req.user[field] = req.body[field];
    });
    await req.user.save();
    res.json({
      message: "Profile updated successfully!",
      user: req.user.toJSON(),
    });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Could not update profile.", error: error.message });
  }
});
module.exports = router;
