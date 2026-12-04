const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ["student", "librarian"], default: "student" },
  department: { type: String, default: "Not assigned" },
  studentId: { type: String, default: "Not assigned" },
  phone: { type: String, default: "" },
  avatarUrl: { type: String, default: "" },
  memberSince: { type: String, default: () => new Date().toLocaleDateString() }
}, { timestamps: true });

userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret.password;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model("User", userSchema);