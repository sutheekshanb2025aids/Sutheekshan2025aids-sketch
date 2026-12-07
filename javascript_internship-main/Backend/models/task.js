const mongoose = require("mongoose")

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 1000, default: "" },
  priority: { type: String, enum: ["Low", "Medium", "High"], required: true, default: "Medium" },
  status: { type: String, enum: ["To Do", "In Progress", "Done"], required: true, default: "To Do" },
  dueDate: { type: Date, default: null },
  imageUrl: { type: String, trim: true, default: "" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  assignees: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
}, { timestamps: true, versionKey: false })

taskSchema.index({ status: 1, priority: 1 })
taskSchema.index({ assignees: 1 })

module.exports = mongoose.model("Task", taskSchema)
