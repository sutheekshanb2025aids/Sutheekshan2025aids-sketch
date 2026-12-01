const { validationResult } = require("express-validator")

function handleValidation(request, response, next) {
  const result = validationResult(request)
  if (result.isEmpty()) return next()

  return response.status(400).json({
    error: "Validation failed",
    details: result.array().map((item) => ({
      field: item.path,
      message: item.msg,
    })),
  })
}

module.exports = { handleValidation }
