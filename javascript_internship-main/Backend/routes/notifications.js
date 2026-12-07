const { Router } = require("express")
const { param } = require("express-validator")
const Notification = require("../models/notification")
const { handleValidation } = require("../middleware/validate")
const { requireAuth } = require("../middleware/auth")

const router = Router()

router.use(requireAuth)

router.get("/", async (request, response) => {
  const notifications = await Notification.find({ recipient: request.user._id })
    .populate("actor", "name")
    .populate("task", "title")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean()
  return response.json({
    notifications,
    unreadCount: notifications.filter(({ readAt }) => !readAt).length,
  })
})

router.patch("/:id/read", [
  param("id").isMongoId().withMessage("Invalid notification identifier"),
  handleValidation,
], async (request, response) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: request.params.id, recipient: request.user._id, readAt: null },
    { readAt: new Date() },
    { new: true },
  )
  if (!notification) return response.status(404).json({ error: "Notification not found" })
  return response.json({ notification })
})

module.exports = router
