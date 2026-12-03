const jwt = require("jsonwebtoken")
const User = require("../models/user")

async function requireAuth(request, response, next) {
  const token = request.cookies && request.cookies.token
  if (!token) {
    return response.status(401).json({ error: "Authentication required." })
  }
  if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET) < 32) {
    return next(new Error("JWT_SECRET is not configured correctly."))
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    if (typeof payload !== "object" || typeof payload.sub !== "string") {
      return response.status(401).json({ error: "Authentication required." })
    }

    const user = await User.findById(payload.sub)
    if (!user || !user.isActive) {
      return response.status(401).json({ error: "Authentication required." })
    }

    request.user = user
    return next()
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return response.status(401).json({ error: "Authentication required." })
    }
    return next(error)
  }
}

function requireAdmin(request, response, next) {
  if (request.user.role !== "Admin") {
    return response.status(403).json({ error: "Administrator access required." })
  }
  return next()
}

module.exports = { requireAuth, requireAdmin }
