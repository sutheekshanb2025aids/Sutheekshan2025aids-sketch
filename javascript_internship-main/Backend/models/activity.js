const mongoose = require("mongoose")

const activitySchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  type: {
    type: String,
    enum: ["task-created", "task-updated", "task-assigned", "task-deleted", "message-sent"],
    required: true,
  },
  summary: { type: String, required: true, trim: true, maxlength: 300 },
  task: { type: mongoose.Schema.Types.ObjectId, ref: "Task", default: null },
}, { timestamps: true, versionKey: false })

activitySchema.index({ createdAt: -1 })

module.exports = mongoose.model("Activity", activitySchema)
