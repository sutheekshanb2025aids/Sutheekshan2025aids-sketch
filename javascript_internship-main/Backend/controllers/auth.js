const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const User = require("../models/user")

const cookieName = "token"
const tokenLifetime = 60 * 60 * 1000

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
    maxAge: tokenLifetime,
  }
}

function createToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: "1h" })
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

function setAuthCookie(response, user) {
  response.cookie(cookieName, createToken(user.id), cookieOptions())
}

async function register(request, response, next) {
  try {
    const { name, email, password } = request.body
    if (Buffer.byteLength(password, "utf8") > 72) {
      return response.status(400).json({ error: "Password must not exceed 72 bytes." })
    }

    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 12),
    })

    setAuthCookie(response, user)
    return response.status(201).json({ user: publicUser(user) })
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({ error: "An account with this email already exists." })
    }
    return next(error)
  }
}

async function login(request, response, next) {
  try {
    const { email, password } = request.body
    if (Buffer.byteLength(password, "utf8") > 72) {
      return response.status(400).json({ error: "Password must not exceed 72 bytes." })
    }

    const user = await User.findOne({ email }).select("+password")
    if (!user || !user.isActive || !(await bcrypt.compare(password, user.password))) {
      return response.status(401).json({ error: "Invalid email or password." })
    }

    setAuthCookie(response, user)
    return response.json({ user: publicUser(user) })
  } catch (error) {
    return next(error)
  }
}

function logout(_request, response) {
  response.clearCookie(cookieName, cookieOptions())
  return response.json({ message: "Logged out successfully." })
}

function currentUser(request, response) {
  return response.json({ user: publicUser(request.user) })
}

module.exports = { register, login, logout, currentUser }
