const mongoose = require("mongoose");
const reservationSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  reservationDate: { type: String, default: () => new Date().toLocaleDateString() },
  status: { type: String, enum: ["Pending", "Approved", "Cancelled"], default: "Pending" }
}, { timestamps: true });
reservationSchema.set("toJSON", { transform: (_doc, ret) => {
  ret.id = ret._id.toString(); ret.bookId = ret.book?._id?.toString() || ret.book?.toString();
  ret.title = ret.book?.title || ""; ret.author = ret.book?.author || "";
  ret.userEmail = ret.user?.email || ""; ret.userName = ret.user?.name || "";
  delete ret.__v; delete ret.book; delete ret.user; return ret;
} });
module.exports = mongoose.model("Reservation", reservationSchema);
