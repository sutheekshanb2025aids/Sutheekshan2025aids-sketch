const { cloudinary, isCloudinaryConfigured } = require("../config/cloudinary")

async function uploadTaskImage(request, response, next) {
  if (!request.file) {
    return response.status(400).json({ error: "Select a JPEG or PNG image to upload" })
  }

  if (!isCloudinaryConfigured()) {
    return response.status(503).json({
      error: "Image uploads are not configured. Set the Cloudinary credentials in Backend/.env.",
    })
  }

  try {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "javascript-internship/tasks", resource_type: "image" },
        (error, uploadedImage) => {
          if (error) return reject(error)
          return resolve(uploadedImage)
        },
      )

      stream.end(request.file.buffer)
    })

    if (!result || !result.secure_url) {
      throw new Error("Cloudinary did not return a secure image URL")
    }

    return response.status(201).json({ imageUrl: result.secure_url })
  } catch (error) {
    return next(error)
  }
}

module.exports = { uploadTaskImage }
