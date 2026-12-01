const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    maxlength: 254,
    unique: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"],
  },
  role: { type: String, enum: ["Member", "Admin"], default: "Member" },
  isActive: { type: Boolean, default: true },
}, { timestamps: true, versionKey: false })

module.exports = mongoose.model("User", userSchema)
