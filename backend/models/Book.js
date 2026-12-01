const mongoose = require("mongoose");
const bookSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  author: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  description: { type: String, default: "" },
  available: { type: Boolean, default: true }
}, { timestamps: true });
bookSchema.set("toJSON", { transform: (_doc, ret) => { ret.id = ret._id.toString(); delete ret.__v; return ret; } });
module.exports = mongoose.model("Book", bookSchema);
