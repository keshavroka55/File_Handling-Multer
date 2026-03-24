/**
 * ============================================
 * config/multer.config.js
 * ============================================
 * This file sets up Multer — a middleware for
 * handling file uploads in Node.js/Express.
 *
 * WHAT THIS FILE DOES:
 *  1. Defines WHERE to save uploaded files
 *  2. Defines HOW to name uploaded files
 *  3. Validates file types (only images + PDFs)
 *  4. Sets a file size limit (5MB)
 *  5. Exports reusable upload handlers
 *
 * USAGE EXAMPLE in a route:
 *   const { uploadAvatar } = require('../config/multer.config');
 *   router.post('/avatar', uploadAvatar.single('file'), handler);
 */

const multer = require("multer");
const path   = require("path");
const fs     = require("fs");

// ─────────────────────────────────────────────
// STEP 1: Define upload folder paths
// __dirname = the folder this file lives in
// We go up two levels (../../) to reach the root
// ─────────────────────────────────────────────
const UPLOAD_DIRS = {
  avatars: path.join(__dirname, "../uploads/avatars"),  // for profile pictures
};

// ─────────────────────────────────────────────
// STEP 2: Auto-create folders if they don't exist
// fs.mkdirSync with { recursive: true } safely
// creates nested folders without throwing errors
// ─────────────────────────────────────────────
Object.entries(UPLOAD_DIRS).forEach(([name, dir]) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`📁 Created upload folder: ${name} → ${dir}`);
  }
});

// ─────────────────────────────────────────────
// STEP 3: Storage Engine
// Tells Multer WHERE to save files and WHAT to name them
// ─────────────────────────────────────────────
const createStorage = (uploadDir) =>
  multer.diskStorage({

    // "destination" decides which folder to save the file in
    destination: (req, file, cb) => {
      cb(null, uploadDir); // null = no error, uploadDir = folder path
    },

    // "filename" decides the final filename on disk
    filename: (req, file, cb) => {
      // Example: "My Photo.JPG" → "my-photo-1719000000000-123456789.jpg"

      const originalName = path.parse(file.originalname).name; // "My Photo"

      const cleanName = originalName
        .toLowerCase()           // "my photo"
        .replace(/\s+/g, "-")    // "my-photo"  (spaces → dashes)
        .replace(/[^a-z0-9\-]/g, ""); // remove special chars like !, @, #

      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      // e.g. "1719000000000-987654321"
      // This prevents two uploads with the same name from overwriting each other

      const extension = path.extname(file.originalname).toLowerCase(); // ".jpg"

      const finalName = `${cleanName}-${uniqueSuffix}${extension}`;
      // e.g. "my-photo-1719000000000-987654321.jpg"

      cb(null, finalName);
    },
  });

// ─────────────────────────────────────────────
// STEP 4: File Filter
// Runs BEFORE saving — rejects unsupported file types
// ─────────────────────────────────────────────
const fileFilter = (req, file, cb) => {
  // Allowed MIME types (browser-reported type)
  const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "application/pdf", // PDFs allowed too
  ];

  // Allowed file extensions (extra safety check)
  const allowedExtensions = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".pdf"];

  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedMimeTypes.includes(file.mimetype) && allowedExtensions.includes(ext)) {
    cb(null, true); // ✅ Accept the file
  } else {
    // ❌ Reject the file with a custom error
    const error = new Error("Only images (jpg, png, gif, webp) and PDFs are allowed");
    error.code  = "LIMIT_FILE_TYPE"; // custom code for the error handler
    cb(error, false);
  }
};

// ─────────────────────────────────────────────
// STEP 5: Factory Function — creates a Multer instance
// A "factory" is a function that creates and returns something
// maxFileSize defaults to 5MB = 5 * 1024 * 1024 bytes
// ─────────────────────────────────────────────
const createUploader = (uploadDir, maxFileSize = 5 * 1024 * 1024) =>
  multer({
    storage:    createStorage(uploadDir),
    fileFilter: fileFilter,
    limits: {
      fileSize: maxFileSize, // max bytes per file
      files:    5,           // max number of files per request
    },
  });

// ─────────────────────────────────────────────
// STEP 6: Create specific uploaders
// Each one points to a different folder
// ─────────────────────────────────────────────
const uploadAvatar     = createUploader(UPLOAD_DIRS.avatars); // for /upload/avatar

// ─────────────────────────────────────────────
// HELPER: Delete a file from disk
// Called when a user replaces their avatar, etc.
// ─────────────────────────────────────────────
const deleteFile = (filename, type) => {
  if (!filename) return; // nothing to delete

  const dir = UPLOAD_DIRS["avatars"];
  const filePath = path.join(dir, filename);

  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath); // synchronously delete the file
      console.log(`🗑️  Deleted: ${filePath}`);
    } catch (err) {
      console.error(`❌ Could not delete file: ${err.message}`);
    }
  }
};

// ─────────────────────────────────────────────
// HELPER: Build a public URL for a file
// e.g. filename="photo.jpg", type="avatar"
// returns "/uploads/avatars/photo.jpg"
// ─────────────────────────────────────────────
const getFileUrl = (filename, type) => {
  if (!filename) return null;
  const folder = 'avatars';
  return `/uploads/${folder}/${filename}`;
};

// ─────────────────────────────────────────────
// EXPORT everything needed by other files
// ─────────────────────────────────────────────
module.exports = {
  uploadAvatar,   // multer instance for avatar uploads
  deleteFile,     // utility to delete a file from disk
  getFileUrl,     // utility to get public URL
  UPLOAD_DIRS,    // raw folder paths (for listing files, etc.)
};