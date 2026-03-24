/**
 * ============================================
 * server.js  (Entry Point)
 * ============================================
 * This is where your Express app starts.
 * Think of it as the "front door" of your backend.
 *
 * It does 3 things:
 *  1. Sets up global middleware (CORS, JSON parsing)
 *  2. Registers routes (what URLs the server listens to)
 *  3. Starts listening on a port
 *
 * HOW TO START:
 *   node server.js
 *   OR (with auto-restart on file changes):
 *   npx nodemon server.js
 */

require("dotenv").config(); // loads variables from .env file into process.env

const express      = require("express");
const cors         = require("cors");
const path         = require("path");

// Our custom files
const uploadRoutes = require("./routes/upload.routes");
const errorHandler = require("./middleware/errorHandler");

// ─────────────────────────────────────────────
// Create the Express app
// ─────────────────────────────────────────────
const app  = express();
const PORT = process.env.PORT || 4000; // use .env value or fallback to 4000

// ─────────────────────────────────────────────
// GLOBAL MIDDLEWARE
// These run on EVERY request before hitting a route
// ─────────────────────────────────────────────

// cors() allows your React frontend (on a different port)
// to talk to this backend without "CORS policy" browser errors
app.use(cors({
  origin: "http://localhost:5173", // Vite's default dev port
  methods: ["GET", "POST", "DELETE"],
}));

// express.json() lets Express read JSON bodies from POST requests
// e.g. req.body will work for JSON payloads
app.use(express.json());

// ─────────────────────────────────────────────
// STATIC FILE SERVING
// Makes the /uploads folder publicly accessible via URL
// e.g. GET http://localhost:4000/uploads/avatars/photo.jpg
// ─────────────────────────────────────────────
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ─────────────────────────────────────────────
// HEALTH CHECK ROUTE
// Simple route to verify the server is running
// Visit: http://localhost:4000/health
// ─────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({
    status:  "✅ Server is running",
    time:    new Date().toLocaleString(),
    port:    PORT,
  });
});

// ─────────────────────────────────────────────
// UPLOAD ROUTES
// All routes from upload.routes.js are prefixed with /upload
// So POST /avatar becomes POST /upload/avatar
// ─────────────────────────────────────────────
app.use("/upload", uploadRoutes);

// Files listing/deleting also use the same router
// GET  /upload/files?type=avatar
// DELETE /upload/files/avatar/photo.jpg

// ─────────────────────────────────────────────
// 404 HANDLER
// If no route matched, send a friendly 404
// This must come AFTER all routes
// ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error:   `Route "${req.method} ${req.url}" does not exist.`,
  });
});

// ─────────────────────────────────────────────
// GLOBAL ERROR HANDLER
// Catches any error thrown by routes or middleware
// Must come LAST, and must have 4 parameters
// ─────────────────────────────────────────────
app.use(errorHandler);

// ─────────────────────────────────────────────
// START SERVER
// ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log(`📁 Files served: http://localhost:${PORT}/uploads\n`);
});