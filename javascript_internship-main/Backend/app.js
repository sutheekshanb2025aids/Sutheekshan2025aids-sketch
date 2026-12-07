const cors = require("cors")
const express = require("express")
const helmet = require("helmet")
const taskRoutes = require("./routes/tasks")
const userRoutes = require("./routes/users")
const uploadRoutes = require("./routes/uploads")
const authRoutes = require("./routes/auth")
const activityRoutes = require("./routes/activity")
const messageRoutes = require("./routes/messages")
const notificationRoutes = require("./routes/notifications")
const cookieParser = require("cookie-parser")
const { errorHandler, notFound } = require("./middleware/error")

const app = express()

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)

app.disable("x-powered-by")
app.use(helmet())
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
    const error = new Error("Origin is not allowed by CORS policy")
    error.status = 403
    return callback(error)
  },
  methods: ["GET", "POST", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type"],
  credentials: true,
}))
app.use(express.json({ limit: "100kb" }))
app.use(express.urlencoded({ extended: false, limit: "100kb" }))
app.use(cookieParser())

app.get("/health", (_request, response) => response.json({ status: "ok" }))
app.get("/api", (_request, response) => {
  const databaseStates = ["disconnected", "connected", "connecting", "disconnecting"]

  response.json({
    message: "API is running",
    database: {
      configured: Boolean(process.env.MONGO_URI),
      status: databaseStates[require("mongoose").connection.readyState],
    },
  })
})
app.use("/api/auth", authRoutes)
app.use("/api/tasks", taskRoutes)
app.use("/api/users", userRoutes)
app.use("/api/uploads", uploadRoutes)
app.use("/api/activity", activityRoutes)
app.use("/api/messages", messageRoutes)
app.use("/api/notifications", notificationRoutes)
app.use(notFound)
app.use(errorHandler)

module.exports = app
