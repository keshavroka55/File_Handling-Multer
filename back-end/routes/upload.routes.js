/**
 * ============================================
 * routes/upload.routes.js
 * ============================================
 * This file defines all the URL endpoints
 * related to file uploads.
 *
 * A "route" is a URL path + HTTP method + handler function.
 * Example:
 *   POST /upload/avatar  → handles avatar uploads
 *   GET  /files/avatars  → lists all avatar files
 *   DELETE /files/:name  → deletes a specific file
 *
 * We keep routes in a separate file to keep
 * server.js clean and easy to read.
 */

const express = require("express");
const path    = require("path");
const fs      = require("fs");

// Import our configured uploaders and helpers
const {
  uploadAvatar,
  uploadCourse,
  deleteFile,
  getFileUrl,
  UPLOAD_DIRS,
} = require("../config/multer.config");

// express.Router() creates a mini-app just for these routes
const router = express.Router();

// ─────────────────────────────────────────────────────────
// ROUTE 1: Upload a single avatar image
// URL: POST /upload/avatar
// Form field name must be "file"
//
// uploadAvatar.single("file") is Multer middleware:
//   - It reads the uploaded file from the request
//   - Validates it (type, size)
//   - Saves it to the avatars folder
//   - Attaches file info to req.file
// ─────────────────────────────────────────────────────────
router.post("/avatar", uploadAvatar.single("file"), (req, res) => {

  // If no file was attached to the request
  if (!req.file) {
    return res.status(400).json({
      success: false,
      error:   "No file was uploaded. Please attach a file.",
    });
  }

  // req.file contains: fieldname, originalname, filename, path, size, mimetype
  res.status(201).json({
    success:  true,
    message:  "Avatar uploaded successfully! 🎉",
    file: {
      name:     req.file.filename,
      size:     `${(req.file.size / 1024).toFixed(1)} KB`, // convert bytes → KB
      type:     req.file.mimetype,
      url:      getFileUrl(req.file.filename, "avatar"), // public URL
    },
  });
});


// ─────────────────────────────────────────────────────────
// ROUTE 3: Upload multiple files at once (max 5)
// URL: POST /upload/multiple
// Form field name must be "files" (plural)
// uploadAvatar.array("files", 5) accepts up to 5 files
// Files are stored in req.files (an array)
// ─────────────────────────────────────────────────────────
router.post("/multiple", uploadAvatar.array("files", 5), (req, res) => {

  if (!req.files || req.files.length === 0) {
    return res.status(400).json({
      success: false,
      error:   "No files were uploaded.",
    });
  }

  // Map each uploaded file to a clean response object
  const uploadedFiles = req.files.map((file) => ({
    name:    file.filename,
    size:    `${(file.size / 1024).toFixed(1)} KB`,
    type:    file.mimetype,
    url:     getFileUrl(file.filename, "avatar"),
  }));

  res.status(201).json({
    success: true,
    message: `${uploadedFiles.length} file(s) uploaded successfully!`,
    count:   uploadedFiles.length,
    files:   uploadedFiles,
  });
});

// ─────────────────────────────────────────────────────────
// ROUTE 4: List all files in a folder
// URL: GET /files?type=avatar  (or ?type=course)
// Query params: ?type=avatar or ?type=course
// ─────────────────────────────────────────────────────────
router.get("/files", (req, res) => {

  // Get the "type" from the URL query string
  // e.g. /files?type=avatar → req.query.type = "avatar"
  const type = req.query.type || "avatar";
  const dir  = type === "course" ? UPLOAD_DIRS.courses : UPLOAD_DIRS.avatars;

  // Read all filenames in the directory
  const files = fs.readdirSync(dir).map((name) => ({
    name,
    url:  getFileUrl(name, type),
    size: `${(fs.statSync(path.join(dir, name)).size / 1024).toFixed(1)} KB`,
  }));

  res.json({
    success: true,
    type,
    count:   files.length,
    files,
  });
});

// ─────────────────────────────────────────────────────────
// ROUTE 5: Delete a specific file
// URL: DELETE /files/:type/:filename
// Example: DELETE /files/avatar/my-photo-123.jpg
// ─────────────────────────────────────────────────────────
router.delete("/files/:type/:filename", (req, res) => {

  const { type, filename } = req.params;
  // req.params contains URL segments marked with ":"
  // e.g. /files/avatar/photo.jpg → { type: "avatar", filename: "photo.jpg" }

  const dir      = type === "avatar" ? UPLOAD_DIRS.avatars : UPLOAD_DIRS.courses;
  const filePath = path.join(dir, filename);

  // Check if the file actually exists before trying to delete
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      success: false,
      error:   `File "${filename}" was not found.`,
    });
  }

  deleteFile(filename, type); // our helper from multer.config.js

  res.json({
    success: true,
    message: `File "${filename}" has been deleted. 🗑️`,
  });
});

// Export the router so server.js can use it
module.exports = router;