/**
 * ============================================
 * middleware/errorHandler.js
 * ============================================
 * A "middleware" is a function Express runs
 * between receiving a request and sending a response.
 *
 * This is a GLOBAL ERROR HANDLER — it catches
 * any error thrown in any route and returns a
 * clean JSON error message to the client.
 *
 * Express recognizes an error handler by its
 * 4 parameters: (err, req, res, next)
 * Normal middleware has 3:             (req, res, next)
 */

const multer = require("multer");

const errorHandler = (err, req, res, next) => {

  console.error(`❌ Error: ${err.message}`); // log to server console

  // ─────────────────────────────────────────
  // CASE 1: Multer-specific errors
  // These are thrown automatically by Multer
  // when limits are exceeded
  // ─────────────────────────────────────────
  if (err instanceof multer.MulterError) {
    // Map Multer error codes to friendly messages
    const multerMessages = {
      LIMIT_FILE_SIZE:       "File is too large. Maximum size is 5MB.",
      LIMIT_FILE_COUNT:      "Too many files. Maximum is 5 files at once.",
      LIMIT_UNEXPECTED_FILE: "Unexpected field name in the form.",
    };

    return res.status(400).json({
      success: false,
      error:   multerMessages[err.code] || `Upload error: ${err.message}`,
    });
  }

  // ─────────────────────────────────────────
  // CASE 2: Our custom file-type error
  // (thrown in fileFilter inside multer.config.js)
  // ─────────────────────────────────────────
  if (err.code === "LIMIT_FILE_TYPE") {
    return res.status(400).json({
      success: false,
      error:   err.message,
    });
  }

  // ─────────────────────────────────────────
  // CASE 3: Any other unexpected server error
  // ─────────────────────────────────────────
  res.status(500).json({
    success: false,
    error:   "Something went wrong on the server.",
    detail:  process.env.NODE_ENV === "development" ? err.message : undefined,
    // Only show detailed error in development, not production
  });
};

module.exports = errorHandler;