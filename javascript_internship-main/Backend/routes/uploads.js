const { Router } = require("express")
const upload = require("../middleware/upload")
const { uploadTaskImage } = require("../controllers/uploadController")
const { requireAuth } = require("../middleware/auth")

const router = Router()

router.use(requireAuth)
router.post("/cloudinary", upload.single("file"), uploadTaskImage)

module.exports = router
