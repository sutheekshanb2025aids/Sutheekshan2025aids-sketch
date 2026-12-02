const cloudinary = require("cloudinary").v2

const credentials = {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
}

cloudinary.config(credentials)

function isCloudinaryConfigured() {
  return Object.values(credentials).every(Boolean)
}

module.exports = { cloudinary, isCloudinaryConfigured }
