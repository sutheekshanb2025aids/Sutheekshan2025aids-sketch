const { Router } = require("express")
const { body, param, query } = require("express-validator")
const bcrypt = require("bcryptjs")
const User = require("../models/user")
const { handleValidation } = require("../middleware/validate")
const { requireAuth, requireAdmin } = require("../middleware/auth")

const router = Router()
const objectId = param("id").isMongoId().withMessage("Invalid user identifier")

router.use(requireAuth)

router.get("/directory", async (_request, response) => {
  const users = await User.find({ isActive: true })
    .select("name email role")
    .sort({ name: 1 })
    .lean()
  return response.json({ users })
})

router.get("/", [
  query("role").optional().isIn(["Member", "Admin"]),
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 100 }),
  handleValidation,
], async (request, response) => {
  const filter = request.user.role === "Admin" ? {} : { _id: request.user._id }
  if (request.query.role) filter.role = request.query.role

  const page = Number(request.query.page || 1)
  const limit = Number(request.query.limit || 20)
  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ])
  return response.json({ users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } })
})

router.get("/:id", [objectId, handleValidation], async (request, response) => {
  if (request.user.role !== "Admin" && request.params.id !== request.user.id) {
    return response.status(404).json({ error: "User not found" })
  }
  const user = await User.findById(request.params.id)
  if (!user) return response.status(404).json({ error: "User not found" })
  return response.json(user)
})

router.post("/", requireAdmin, [
  body("name").isString().trim().isLength({ min: 1, max: 100 }),
  body("email").isEmail().normalizeEmail().isLength({ max: 254 }),
  body("password").isString().isLength({ min: 8 }).custom((password) => Buffer.byteLength(password, "utf8") <= 72),
  body("role").optional().isIn(["Member", "Admin"]),
  body("isActive").optional().isBoolean().toBoolean(),
  handleValidation,
], async (request, response) => {
  const { name, email, password, role, isActive } = request.body
  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 12),
    role,
    isActive,
  })
  return response.status(201).json(user)
})

router.patch("/:id", [
  objectId,
  body().custom((value) => typeof value === "object" && value !== null && !Array.isArray(value) && Object.keys(value).length > 0)
    .withMessage("At least one field is required"),
  body("name").optional().isString().trim().isLength({ min: 1, max: 100 }),
  body("email").optional().isEmail().normalizeEmail().isLength({ max: 254 }),
  body("role").optional().isIn(["Member", "Admin"]),
  body("isActive").optional().isBoolean().toBoolean(),
  handleValidation,
], async (request, response) => {
  const isAdmin = request.user.role === "Admin"
  if (!isAdmin && (request.body.role !== undefined || request.body.isActive !== undefined)) {
    return response.status(403).json({ error: "Only administrators can change roles or account status." })
  }
  if (!isAdmin && request.params.id !== request.user.id) {
    return response.status(404).json({ error: "User not found" })
  }
  const allowedFields = isAdmin
    ? ["name", "email", "role", "isActive"]
    : ["name", "email"]
  const updates = Object.fromEntries(
    allowedFields
      .filter((field) => request.body[field] !== undefined)
      .map((field) => [field, request.body[field]]),
  )

  const filter = { _id: request.params.id }
  const user = await User.findOneAndUpdate(filter, updates, {
    new: true,
    runValidators: true,
    context: "query",
  })
  if (!user) return response.status(404).json({ error: "User not found" })
  return response.json(user)
})

router.delete("/:id", [objectId, handleValidation], async (request, response) => {
  if (request.user.role !== "Admin" && request.params.id !== request.user.id) {
    return response.status(404).json({ error: "User not found" })
  }
  const user = await User.findByIdAndDelete(request.params.id)
  if (!user) return response.status(404).json({ error: "User not found" })
  return response.status(204).send()
})

module.exports = router
