const mongoose = require("mongoose")

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  content: { type: String, required: true, trim: true, minlength: 1, maxlength: 2000 },
}, { timestamps: true, versionKey: false })

messageSchema.index({ createdAt: -1 })

module.exports = mongoose.model("Message", messageSchema)
