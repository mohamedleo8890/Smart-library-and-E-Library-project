require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const authRoutes = require("./routes/authRoutes");
const libraryRoutes = require("./routes/libraryRoutes");
const app = express();
const PORT = process.env.PORT || 5000;
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) { console.error("Missing MONGO_URI or JWT_SECRET. Create backend/.env first."); process.exit(1); }
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:3000" }));
app.use(express.json({ limit: "10mb" }));
app.get("/", (_req, res) => res.json({ message: "Smart Library API is running." }));
app.use("/api/auth", authRoutes);
app.use("/api/library", libraryRoutes);
app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ message: "Internal server error." }); });
mongoose.connect(process.env.MONGO_URI).then(() => {
  console.log("Connected to MongoDB.");
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}).catch(error => { console.error("MongoDB connection failed:", error.message); process.exit(1); });
