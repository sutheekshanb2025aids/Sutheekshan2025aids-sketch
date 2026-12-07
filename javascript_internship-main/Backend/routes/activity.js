const { Router } = require("express")
const Activity = require("../models/activity")
const { requireAuth } = require("../middleware/auth")

const router = Router()

router.use(requireAuth)

router.get("/", async (_request, response) => {
  const activities = await Activity.find()
    .populate("actor", "name email")
    .populate("task", "title")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean()
  return response.json({ activities })
})

module.exports = router
