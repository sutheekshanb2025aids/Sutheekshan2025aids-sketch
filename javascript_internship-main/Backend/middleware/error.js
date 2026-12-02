function notFound(request, response) {
  response.status(404).json({ error: "Route not found", path: request.originalUrl })
}

function errorHandler(error, _request, response, next) {
  if (response.headersSent) return next(error)

  if (error.name === "ValidationError") {
    const details = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }))
    return response.status(400).json({ error: "Validation failed", details })
  }

  if (error.name === "CastError") {
    return response.status(400).json({ error: "Invalid identifier" })
  }

  if (error.code === 11000) {
    return response.status(409).json({ error: "A record with that value already exists" })
  }

  if (error.code === "LIMIT_FILE_SIZE") {
    return response.status(413).json({ error: "Image must be 2 MB or smaller" })
  }

  const status = error.status || error.statusCode || 500
  const message = status >= 500 && process.env.NODE_ENV === "production"
    ? "Internal server error"
    : error.message

  return response.status(status).json({ error: message })
}

module.exports = { errorHandler, notFound }
