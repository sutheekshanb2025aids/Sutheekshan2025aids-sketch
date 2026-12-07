const { Router } = require("express")
const { body } = require("express-validator")
const Message = require("../models/message")
const User = require("../models/user")
const { handleValidation } = require("../middleware/validate")
const { requireAuth } = require("../middleware/auth")
const { recordActivity, notifyUsers } = require("../services/collaboration")

const router = Router()

router.use(requireAuth)

router.get("/", async (_request, response) => {
  const messages = await Message.find()
    .populate("sender", "name email")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean()
  return response.json({ messages: messages.reverse() })
})

router.post("/", [
  body("content").isString().trim().isLength({ min: 1, max: 2000 }),
  handleValidation,
], async (request, response) => {
  const message = await Message.create({
    sender: request.user._id,
    content: request.body.content,
  })
  const populatedMessage = await Message.findById(message.id)
    .populate("sender", "name email")
    .lean()
  const io = request.app.get("io")
  if (io) io.to("workspace").emit("message:new", populatedMessage)

  await recordActivity(request, {
    actor: request.user._id,
    type: "message-sent",
    summary: `${request.user.name} sent a workspace message`,
  })
  const users = await User.find({ isActive: true }).select("_id").lean()
  await notifyUsers(request, {
    recipients: users.map(({ _id }) => _id),
    actor: request.user._id,
    type: "new-message",
    message: `${request.user.name} sent a new workspace message`,
  })
  return response.status(201).json({ message: populatedMessage })
})

module.exports = router
