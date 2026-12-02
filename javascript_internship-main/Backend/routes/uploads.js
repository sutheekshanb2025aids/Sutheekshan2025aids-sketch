const { Router } = require("express")
const upload = require("../middleware/upload")
const { uploadTaskImage } = require("../controllers/uploadController")

const router = Router()

router.post("/cloudinary", upload.single("file"), uploadTaskImage)

module.exports = router
