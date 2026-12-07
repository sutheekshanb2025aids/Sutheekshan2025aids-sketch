const Activity = require("../models/activity")
const Notification = require("../models/notification")

function emitToWorkspace(request, event, payload) {
  const io = request.app.get("io")
  if (io) io.to("workspace").emit(event, payload)
}

async function recordActivity(request, { actor, type, summary, task = null }) {
  const activity = await Activity.create({ actor, type, summary, task })
  const populated = await Activity.findById(activity.id)
    .populate("actor", "name email")
    .populate("task", "title")
    .lean()
  emitToWorkspace(request, "activity:new", populated)
  return populated
}

async function notifyUsers(request, { recipients, actor, type, message, task = null }) {
  const uniqueRecipients = [...new Set(recipients.map(String))]
    .filter((recipient) => recipient !== String(actor))
  if (!uniqueRecipients.length) return []

  const notifications = await Notification.insertMany(uniqueRecipients.map((recipient) => ({
    recipient,
    actor,
    type,
    message,
    task,
  })))
  const populated = await Notification.find({ _id: { $in: notifications.map(({ id }) => id) } })
    .populate("actor", "name")
    .populate("task", "title")
    .lean()
  const io = request.app.get("io")
  if (io) {
    for (const notification of populated) {
      io.to(`user:${notification.recipient}`).emit("notification:new", notification)
    }
  }
  return populated
}

module.exports = { emitToWorkspace, notifyUsers, recordActivity }
