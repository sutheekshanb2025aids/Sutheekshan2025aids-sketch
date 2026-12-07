const { Router } = require("express")
const { body, param, query } = require("express-validator")
const Task = require("../models/task")
const User = require("../models/user")
const { handleValidation } = require("../middleware/validate")
const { requireAuth } = require("../middleware/auth")
const { emitToWorkspace, notifyUsers, recordActivity } = require("../services/collaboration")

const router = Router()
const taskScope = (user) => user.role === "Admin"
  ? {}
  : { $or: [{ owner: user._id }, { assignees: user._id }] }
const objectId = param("id").isMongoId().withMessage("Invalid task identifier")

router.use(requireAuth)

router.get("/", [
  query("status").optional().isIn(["To Do", "In Progress", "Done"]),
  query("priority").optional().isIn(["Low", "Medium", "High"]),
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 100 }),
  handleValidation,
], async (request, response) => {
  const filter = taskScope(request.user)
  if (request.query.status) filter.status = request.query.status
  if (request.query.priority) filter.priority = request.query.priority

  const page = Number(request.query.page || 1)
  const limit = Number(request.query.limit || 20)
  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate("owner", "name email")
      .populate("assignees", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Task.countDocuments(filter),
  ])

  response.json({ tasks, pagination: { page, limit, total, pages: Math.ceil(total / limit) } })
})

router.get("/:id", [objectId, handleValidation], async (request, response) => {
  const task = await Task.findOne({ _id: request.params.id, ...taskScope(request.user) })
    .populate("owner", "name email")
    .populate("assignees", "name email")
  if (!task) return response.status(404).json({ error: "Task not found" })
  return response.json(task)
})

router.post("/", [
  body("title").isString().trim().isLength({ min: 1, max: 120 }),
  body("description").optional({ nullable: true }).isString().trim().isLength({ max: 1000 }),
  body("priority").optional().isIn(["Low", "Medium", "High"]),
  body("status").optional().isIn(["To Do", "In Progress", "Done"]),
  body("dueDate").optional({ nullable: true }).isISO8601().toDate(),
  body("imageUrl").optional({ nullable: true }).isURL({ protocols: ["https"], require_protocol: true }),
  body("assignees").optional().isArray({ max: 20 }),
  body("assignees.*").optional().isMongoId(),
  body("owner").not().exists().withMessage("Task ownership is assigned automatically"),
  handleValidation,
], async (request, response) => {
  const { title, description, priority, status, dueDate, imageUrl, assignees = [] } = request.body
  const users = await User.find({ _id: { $in: assignees }, isActive: true }).select("_id").lean()
  if (users.length !== new Set(assignees.map(String)).size) {
    return response.status(400).json({ error: "One or more assignees are invalid." })
  }
  const task = await Task.create({
    title,
    description,
    priority,
    status,
    dueDate,
    imageUrl,
    owner: request.user._id,
    assignees,
  })
  await task.populate([
    { path: "owner", select: "name email" },
    { path: "assignees", select: "name email" },
  ])
  emitToWorkspace(request, "task:new", task)
  await recordActivity(request, {
    actor: request.user._id,
    type: "task-created",
    summary: `${request.user.name} created "${task.title}"`,
    task: task._id,
  })
  await notifyUsers(request, {
    recipients: assignees,
    actor: request.user._id,
    type: "task-assigned",
    message: `${request.user.name} assigned you to "${task.title}"`,
    task: task._id,
  })
  return response.status(201).json(task)
})

router.patch("/:id", [
  objectId,
  body().custom((value) => typeof value === "object" && value !== null && !Array.isArray(value) && Object.keys(value).length > 0)
    .withMessage("At least one field is required"),
  body("title").optional().isString().trim().isLength({ min: 1, max: 120 }),
  body("description").optional({ nullable: true }).isString().trim().isLength({ max: 1000 }),
  body("priority").optional().isIn(["Low", "Medium", "High"]),
  body("status").optional().isIn(["To Do", "In Progress", "Done"]),
  body("dueDate").optional({ nullable: true }).isISO8601().toDate(),
  body("imageUrl").optional({ nullable: true }).isURL({ protocols: ["https"], require_protocol: true }),
  body("assignees").optional().isArray({ max: 20 }),
  body("assignees.*").optional().isMongoId(),
  body("owner").not().exists().withMessage("Task ownership cannot be changed"),
  handleValidation,
], async (request, response) => {
  const task = await Task.findOne({ _id: request.params.id, ...taskScope(request.user) })
  if (!task) return response.status(404).json({ error: "Task not found" })

  const isOwner = request.user.role === "Admin" || String(task.owner) === request.user.id
  const allowedFields = ["title", "description", "priority", "status", "dueDate", "imageUrl", "assignees"]
  if (!isOwner && Object.keys(request.body).some((field) => field !== "status")) {
    return response.status(403).json({ error: "Only the task owner can edit task details." })
  }
  const updates = Object.fromEntries(
    allowedFields
      .filter((field) => request.body[field] !== undefined)
      .map((field) => [field, request.body[field]]),
  )
  let newAssignees = []
  if (updates.assignees) {
    const users = await User.find({
      _id: { $in: updates.assignees },
      isActive: true,
    }).select("_id").lean()
    if (users.length !== new Set(updates.assignees.map(String)).size) {
      return response.status(400).json({ error: "One or more assignees are invalid." })
    }
    newAssignees = updates.assignees.filter((id) => !task.assignees.some((existing) => String(existing) === String(id)))
  }

  const updatedTask = await Task.findOneAndUpdate(
    { _id: request.params.id, ...taskScope(request.user) },
    updates,
    {
    new: true,
    runValidators: true,
    context: "query",
    },
  )
  if (!updatedTask) return response.status(404).json({ error: "Task not found" })
  await updatedTask.populate([
    { path: "owner", select: "name email" },
    { path: "assignees", select: "name email" },
  ])
  emitToWorkspace(request, "task:updated", updatedTask)

  const changedAssignees = Boolean(updates.assignees)
  await recordActivity(request, {
    actor: request.user._id,
    type: changedAssignees ? "task-assigned" : "task-updated",
    summary: changedAssignees
      ? `${request.user.name} updated assignees for "${updatedTask.title}"`
      : `${request.user.name} updated "${updatedTask.title}"`,
    task: updatedTask._id,
  })
  if (newAssignees.length) {
    await notifyUsers(request, {
      recipients: newAssignees,
      actor: request.user._id,
      type: "task-assigned",
      message: `${request.user.name} assigned you to "${updatedTask.title}"`,
      task: updatedTask._id,
    })
  }
  return response.json(updatedTask)
})

router.delete("/:id", [objectId, handleValidation], async (request, response) => {
  const task = await Task.findOne({ _id: request.params.id, ...taskScope(request.user) })
  if (!task) return response.status(404).json({ error: "Task not found" })
  if (request.user.role !== "Admin" && String(task.owner) !== request.user.id) {
    return response.status(403).json({ error: "Only the task owner can delete it." })
  }
  await task.deleteOne()
  emitToWorkspace(request, "task:deleted", { _id: task.id })
  await recordActivity(request, {
    actor: request.user._id,
    type: "task-deleted",
    summary: `${request.user.name} deleted "${task.title}"`,
  })
  return response.status(204).send()
})

module.exports = router
