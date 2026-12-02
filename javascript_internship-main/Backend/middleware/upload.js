const multer = require("multer")

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter(_request, file, callback) {
    if (file.mimetype !== "image/jpeg" && file.mimetype !== "image/png") {
      const error = new Error("Only JPEG and PNG images are allowed")
      error.status = 400
      return callback(error)
    }

    return callback(null, true)
  },
})

module.exports = upload
