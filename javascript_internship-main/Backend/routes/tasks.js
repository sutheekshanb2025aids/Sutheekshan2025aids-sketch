const { Router } = require("express")
const { body, param, query } = require("express-validator")
const Task = require("../models/task")
const { handleValidation } = require("../middleware/validate")
const { requireAuth } = require("../middleware/auth")

const router = Router()
const taskScope = (user) => user.role === "Admin" ? {} : { owner: user._id }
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
  body("owner").not().exists().withMessage("Task ownership is assigned automatically"),
  handleValidation,
], async (request, response) => {
  const { title, description, priority, status, dueDate, imageUrl } = request.body
  const task = await Task.create({
    title,
    description,
    priority,
    status,
    dueDate,
    imageUrl,
    owner: request.user._id,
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
  body("owner").not().exists().withMessage("Task ownership cannot be changed"),
  handleValidation,
], async (request, response) => {
  const allowedFields = ["title", "description", "priority", "status", "dueDate", "imageUrl"]
  const updates = Object.fromEntries(
    allowedFields
      .filter((field) => request.body[field] !== undefined)
      .map((field) => [field, request.body[field]]),
  )

  const task = await Task.findOneAndUpdate(
    { _id: request.params.id, ...taskScope(request.user) },
    updates,
    {
    new: true,
    runValidators: true,
    context: "query",
    },
  )
  if (!task) return response.status(404).json({ error: "Task not found" })
  return response.json(task)
})

router.delete("/:id", [objectId, handleValidation], async (request, response) => {
  const task = await Task.findOneAndDelete({ _id: request.params.id, ...taskScope(request.user) })
  if (!task) return response.status(404).json({ error: "Task not found" })
  return response.status(204).send()
})

module.exports = router
