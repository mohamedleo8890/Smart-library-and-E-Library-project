const mongoose = require("mongoose");
const borrowingSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  borrowDate: { type: String, default: () => new Date().toLocaleDateString() },
  returnDate: { type: String, default: "" },
  status: { type: String, enum: ["Borrowed", "Returned"], default: "Borrowed" }
}, { timestamps: true });
borrowingSchema.set("toJSON", { transform: (_doc, ret) => {
  ret.id = ret._id.toString(); ret.bookId = ret.book?._id?.toString() || ret.book?.toString();
  ret.title = ret.book?.title || ""; ret.author = ret.book?.author || "";
  ret.userEmail = ret.user?.email || ""; ret.userName = ret.user?.name || "";
  delete ret.__v; delete ret.book; delete ret.user; return ret;
} });
module.exports = mongoose.model("Borrowing", borrowingSchema);
