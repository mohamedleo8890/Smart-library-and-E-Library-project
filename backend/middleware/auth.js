const jwt = require("jsonwebtoken");
const User = require("../models/User");
async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Please log in first." });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: "User account not found." });
    req.user = user; next();
  } catch (_error) { return res.status(401).json({ message: "Invalid or expired session. Please log in again." }); }
}
function librarianOnly(req, res, next) {
  if (req.user.role !== "librarian") return res.status(403).json({ message: "Librarian access required." });
  next();
}
module.exports = { protect, librarianOnly };
