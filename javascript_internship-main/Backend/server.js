require("dotenv").config()

const mongoose = require("mongoose")
const http = require("node:http")
const jwt = require("jsonwebtoken")
const { Server } = require("socket.io")
const User = require("./models/user")
const app = require("./app")

const port = Number(process.env.PORT || 3001)

async function startServer() {
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535.")
  }
  if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET) < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters.")
  }

  const server = http.createServer(app)
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
  const io = new Server(server, {
    cors: { origin: allowedOrigins, credentials: true },
  })
  app.set("io", io)

  io.use(async (socket, next) => {
    const token = (socket.handshake.headers.cookie || "")
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith("token="))
      ?.slice("token=".length)
    if (!token) return next(new Error("Authentication required."))

    let payload
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET)
    } catch (error) {
      if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
        return next(new Error("Authentication required."))
      }
      return next(error)
    }
    if (typeof payload !== "object" || typeof payload.sub !== "string") {
      return next(new Error("Authentication required."))
    }
    let user
    try {
      user = await User.findById(payload.sub)
    } catch (error) {
      return next(error)
    }
    if (!user || !user.isActive) return next(new Error("Authentication required."))
    socket.data.userId = user.id
    return next()
  })
  io.on("connection", (socket) => {
    socket.join("workspace")
    socket.join(`user:${socket.data.userId}`)
  })

  server.listen(port, () => {
    console.log(`Server running on port ${port}`)
  })

  server.on("error", (error) => {
    console.error("Failed to start HTTP server:", error)
    mongoose.disconnect()
      .catch((disconnectError) => {
        console.error("Failed to disconnect from MongoDB:", disconnectError)
      })
      .finally(() => {
        process.exitCode = 1
      })
  })

  const mongoUri = process.env.MONGO_URI
  if (!mongoUri) {
    console.warn("MONGO_URI is not set; starting without MongoDB.")
    return
  }

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 })
    console.log("MongoDB connected successfully")
  } catch (error) {
    console.error("MongoDB connection failed; the API is still running without database access:", error)
  }
}

startServer().catch((error) => {
  console.error("Backend startup failed:", error)
  process.exitCode = 1
})
