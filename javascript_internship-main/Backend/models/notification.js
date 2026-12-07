const mongoose = require("mongoose")

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  type: { type: String, enum: ["task-assigned", "new-message"], required: true },
  message: { type: String, required: true, trim: true, maxlength: 300 },
  task: { type: mongoose.Schema.Types.ObjectId, ref: "Task", default: null },
  readAt: { type: Date, default: null },
}, { timestamps: true, versionKey: false })

notificationSchema.index({ recipient: 1, createdAt: -1 })

module.exports = mongoose.model("Notification", notificationSchema)
