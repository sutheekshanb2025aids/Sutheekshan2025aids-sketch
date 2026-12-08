const assert = require("node:assert/strict")
const test = require("node:test")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const mongoose = require("mongoose")

process.env.JWT_SECRET = "test-secret-that-is-at-least-32-bytes"

const app = require("../app")
const Activity = require("../models/activity")
const Task = require("../models/task")
const User = require("../models/user")

const userId = new mongoose.Types.ObjectId()
const testUser = {
  _id: userId,
  id: userId.toString(),
  name: "Test Member",
  email: "member@example.com",
  role: "Member",
  isActive: true,
}

async function withServer(callback) {
  const server = app.listen(0)
  await new Promise((resolve) => server.once("listening", resolve))

  try {
    await callback(`http://127.0.0.1:${server.address().port}`)
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve())
    })
  }
}

function replaceMethod(target, name, replacement, context) {
  const original = target[name]
  target[name] = replacement
  context.after(() => {
    target[name] = original
  })
}

function authCookie(user = testUser) {
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: "1h" })
  return `token=${token}`
}

test("API health and unknown routes return their documented responses", async () => {
  await withServer(async (baseUrl) => {
    const [health, api, missing] = await Promise.all([
      fetch(`${baseUrl}/health`),
      fetch(`${baseUrl}/api`),
      fetch(`${baseUrl}/not-a-route`),
    ])

    assert.equal(health.status, 200)
    assert.deepEqual(await health.json(), { status: "ok" })
    assert.equal(api.status, 200)
    assert.equal((await api.json()).message, "API is running")
    assert.equal(missing.status, 404)
    assert.equal((await missing.json()).error, "Route not found")
  })
})

test("authentication supports registration, login, current user, and logout", async (context) => {
  const password = "password123"
  const user = {
    ...testUser,
    password: await bcrypt.hash(password, 4),
  }

  replaceMethod(User, "create", async (values) => {
    assert.equal(values.email, "member@example.com")
    user.password = values.password
    return user
  }, context)
  replaceMethod(User, "findOne", () => ({
    select: async () => user,
  }), context)
  replaceMethod(User, "findById", async () => user, context)

  await withServer(async (baseUrl) => {
    const registration = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test Member", email: "MEMBER@example.com", password }),
    })
    const registrationBody = await registration.json()

    assert.equal(registration.status, 201)
    assert.equal(registrationBody.user.email, "member@example.com")
    assert.equal(registrationBody.user.role, "Member")
    assert.equal(registrationBody.user.password, undefined)
    assert.match(registration.headers.get("set-cookie"), /HttpOnly/i)

    const failedLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "member@example.com", password: "incorrect-password" }),
    })
    assert.equal(failedLogin.status, 401)

    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "member@example.com", password }),
    })
    assert.equal(login.status, 200)
    assert.match(login.headers.get("set-cookie"), /HttpOnly/i)

    const cookie = login.headers.get("set-cookie").split(";")[0]
    const currentUser = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: cookie },
    })
    assert.equal(currentUser.status, 200)
    assert.equal((await currentUser.json()).user.email, "member@example.com")

    const logout = await fetch(`${baseUrl}/api/auth/logout`, { method: "POST" })
    assert.equal(logout.status, 200)
    assert.equal((await logout.json()).message, "Logged out successfully.")
    assert.match(logout.headers.get("set-cookie"), /token=/)
  })
})

test("registration rejects duplicate accounts and protected routes reject anonymous access", async (context) => {
  replaceMethod(User, "create", async () => {
    throw Object.assign(new Error("Duplicate email"), { code: 11000 })
  }, context)

  await withServer(async (baseUrl) => {
    const duplicate = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Member",
        email: "member@example.com",
        password: "password123",
      }),
    })
    assert.equal(duplicate.status, 409)

    const anonymousTasks = await fetch(`${baseUrl}/api/tasks`)
    assert.equal(anonymousTasks.status, 401)
    assert.equal((await anonymousTasks.json()).error, "Authentication required.")
  })
})

test("task endpoints list and create tasks and validate task identifiers", async (context) => {
  const taskId = new mongoose.Types.ObjectId()
  const task = {
    _id: taskId,
    id: taskId.toString(),
    title: "Test task",
    description: "Test task description",
    owner: userId,
    assignees: [],
    populate: async function populate() {
      return this
    },
  }
  const activityId = new mongoose.Types.ObjectId()
  const listQuery = {
    populate() { return this },
    sort() { return this },
    skip() { return this },
    limit() { return this },
    lean: async () => [task],
  }
  const activityQuery = {
    populate() { return this },
    lean: async () => ({ summary: "Test activity" }),
  }
  const userQuery = {
    select() { return this },
    lean: async () => [],
  }

  replaceMethod(User, "findById", async () => testUser, context)
  replaceMethod(User, "find", () => userQuery, context)
  replaceMethod(Task, "find", () => listQuery, context)
  replaceMethod(Task, "countDocuments", async () => 1, context)
  replaceMethod(Task, "create", async (values) => {
    Object.assign(task, values)
    return task
  }, context)
  replaceMethod(Activity, "create", async () => ({ id: activityId.toString() }), context)
  replaceMethod(Activity, "findById", () => activityQuery, context)

  await withServer(async (baseUrl) => {
    const headers = { Cookie: authCookie(), "Content-Type": "application/json" }
    const list = await fetch(`${baseUrl}/api/tasks`, { headers })
    const listBody = await list.json()
    assert.equal(list.status, 200)
    assert.equal(listBody.tasks.length, 1)
    assert.equal(listBody.pagination.total, 1)

    const invalidId = await fetch(`${baseUrl}/api/tasks/not-an-id`, {
      headers: { Cookie: authCookie() },
    })
    assert.equal(invalidId.status, 400)

    const invalidTask = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers,
      body: JSON.stringify({ description: "Missing title" }),
    })
    assert.equal(invalidTask.status, 400)

    const created = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers,
      body: JSON.stringify({ title: "Test task", description: "Test task description" }),
    })
    assert.equal(created.status, 201)
    assert.equal((await created.json()).title, "Test task")
    assert.equal(String(task.owner), userId.toString())
  })
})
