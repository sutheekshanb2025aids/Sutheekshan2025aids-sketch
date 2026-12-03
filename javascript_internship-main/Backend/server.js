require("dotenv").config()

const mongoose = require("mongoose")
const app = require("./app")

const port = Number(process.env.PORT || 3001)

async function startServer() {
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535.")
  }
  if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET) < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters.")
  }

  const server = app.listen(port, () => {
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
