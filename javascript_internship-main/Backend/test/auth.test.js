const assert = require("node:assert/strict")
const test = require("node:test")
const mongoose = require("mongoose")
const app = require("../app")
const Activity = require("../models/activity")
const Message = require("../models/message")
const Notification = require("../models/notification")
const Task = require("../models/task")
const User = require("../models/user")

test("user emails are normalized and new accounts default to Member", async () => {
  const user = new User({
    name: "Task Owner",
    email: "  OWNER@example.com ",
    password: "a-secure-password",
  })

  assert.equal(user.email, "owner@example.com")
  assert.equal(user.role, "Member")
  await user.validate()
})

test("task requires an owner", async () => {
  const task = new Task({ title: "Private task" })
  await assert.rejects(task.validate(), (error) => Boolean(error.errors.owner))
})

test("task supports assigned workspace members", async () => {
  const task = new Task({
    title: "Shared task",
    owner: new mongoose.Types.ObjectId(),
    assignees: [new mongoose.Types.ObjectId()],
  })
  await task.validate()
  assert.equal(task.assignees.length, 1)
})

test("collaboration records enforce their required references and content", async () => {
  const userId = new mongoose.Types.ObjectId()
  await assert.rejects(new Activity({ summary: "Task created" }).validate(), (error) => Boolean(error.errors.actor))
  await assert.rejects(new Message({ sender: userId, content: " " }).validate(), (error) => Boolean(error.errors.content))
  await assert.rejects(new Notification({ actor: userId, type: "new-message", message: "New message" }).validate(), (error) => Boolean(error.errors.recipient))
})

test("protected endpoints reject anonymous requests and registration validates input", async (context) => {
  const server = app.listen(0)
  context.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve())
  }))
  await new Promise((resolve) => server.once("listening", resolve))

  const baseUrl = `http://127.0.0.1:${server.address().port}`
  const [tasksResponse, uploadResponse, activityResponse, messagesResponse, notificationsResponse, registrationResponse] = await Promise.all([
    fetch(`${baseUrl}/api/tasks`),
    fetch(`${baseUrl}/api/uploads/cloudinary`, { method: "POST" }),
    fetch(`${baseUrl}/api/activity`),
    fetch(`${baseUrl}/api/messages`),
    fetch(`${baseUrl}/api/notifications`),
    fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "invalid", password: "short" }),
    }),
  ])

  assert.equal(tasksResponse.status, 401)
  assert.equal(uploadResponse.status, 401)
  assert.equal(activityResponse.status, 401)
  assert.equal(messagesResponse.status, 401)
  assert.equal(notificationsResponse.status, 401)
  assert.equal(registrationResponse.status, 400)
  assert.equal(mongoose.connection.readyState, 0)
})
