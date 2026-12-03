const { Router } = require("express")
const { body } = require("express-validator")
const authController = require("../controllers/auth")
const { requireAuth } = require("../middleware/auth")
const { handleValidation } = require("../middleware/validate")

const router = Router()

const email = body("email").isEmail().withMessage("Enter a valid email address").normalizeEmail()
const password = body("password").isString().isLength({ min: 8 }).withMessage("Password must contain at least 8 characters")

router.post("/register", [
  body("name").isString().trim().isLength({ min: 1, max: 100 }).withMessage("Name is required"),
  email,
  password,
  handleValidation,
], authController.register)

router.post("/login", [
  email,
  body("password").isString().notEmpty().withMessage("Password is required"),
  handleValidation,
], authController.login)

router.post("/logout", authController.logout)
router.get("/me", requireAuth, authController.currentUser)

module.exports = router
