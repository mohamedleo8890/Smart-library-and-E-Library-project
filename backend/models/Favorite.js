const mongoose = require("mongoose");
const favoriteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true }
}, { timestamps: true });
favoriteSchema.index({ user: 1, book: 1 }, { unique: true });
favoriteSchema.set("toJSON", { transform: (_doc, ret) => {
  ret.id = ret._id.toString(); ret.bookId = ret.book?._id ? ret.book._id.toString() : ret.book.toString();
  ret.userId = ret.user?._id ? ret.user._id.toString() : ret.user.toString();
  delete ret.__v; delete ret.user; delete ret.book; return ret;
} });
module.exports = mongoose.model("Favorite", favoriteSchema);
