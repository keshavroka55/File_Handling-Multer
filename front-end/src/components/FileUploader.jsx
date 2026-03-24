/**
 * ============================================
 * src/components/FileUploader.jsx
 * ============================================
 * A reusable file upload component.
 *
 * PROPS (inputs to this component):
 *   - uploadType: "avatar" or "course"
 *   - title: display title shown at the top
 *   - accept: which file types to allow in the picker
 *             e.g. "image/*" or "image/*,.pdf"
 *
 * WHAT IT DOES:
 *   1. Shows a drag-and-drop / click-to-browse area
 *   2. Previews the selected image before uploading
 *   3. Sends the file to the backend via fetch()
 *   4. Shows upload progress, success, or error messages
 */

import { useState, useRef } from "react";

// The backend URL — change this if your server runs on a different port
const API_BASE = "http://localhost:4000";

function FileUploader({ uploadType = "avatar", title = "Upload File", accept = "image/*" }) {

  // ─────────────────────────────────────────
  // STATE — React re-renders when these change
  // ─────────────────────────────────────────
  const [selectedFile, setSelectedFile]   = useState(null);   // the File object
  const [previewUrl,   setPreviewUrl]     = useState(null);   // local preview URL
  const [uploading,    setUploading]      = useState(false);  // loading state
  const [result,       setResult]         = useState(null);   // upload result from server
  const [error,        setError]          = useState(null);   // error message
  const [isDragging,   setIsDragging]     = useState(false);  // drag-over state

  // useRef lets us programmatically click the hidden <input type="file">
  const fileInputRef = useRef(null);

  // ─────────────────────────────────────────
  // Handle file selection (from input or drag)
  // ─────────────────────────────────────────
  const handleFileSelect = (file) => {
    if (!file) return;

    // Reset previous results
    setResult(null);
    setError(null);

    // Store the File object in state
    setSelectedFile(file);

    // Create a local URL to preview the image (no upload yet)
    // URL.createObjectURL() makes a temporary browser URL like "blob:..."
    if (file.type.startsWith("image/")) {
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    } else {
      setPreviewUrl(null); // PDFs don't preview as images
    }
  };

  // ─────────────────────────────────────────
  // Handle <input type="file"> change event
  // e.target.files is a FileList (array-like)
  // ─────────────────────────────────────────
  const handleInputChange = (e) => {
    const file = e.target.files[0]; // we only care about the first file
    handleFileSelect(file);
  };

  // ─────────────────────────────────────────
  // Drag-and-drop handlers
  // e.preventDefault() stops browser from opening the file
  // ─────────────────────────────────────────
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0]; // get first dropped file
    handleFileSelect(file);
  };

  // ─────────────────────────────────────────
  // UPLOAD — sends the file to the Express backend
  // FormData is the correct way to send files over HTTP
  // ─────────────────────────────────────────
  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select a file first.");
      return;
    }

    setUploading(true);
    setError(null);
    setResult(null);

    try {
      // FormData is like a form submission — supports file uploads
      const formData = new FormData();
      formData.append("file", selectedFile); // "file" must match the backend field name

      // fetch() sends an HTTP request
      // We do NOT set Content-Type header — the browser sets it automatically
      // with the correct multipart boundary for FormData
      const response = await fetch(`${API_BASE}/upload/${uploadType}`, {
        method: "POST",
        body:   formData,
      });

      // Parse the JSON response from Express
      const data = await response.json();

      if (!response.ok) {
        // HTTP error (4xx or 5xx) — show the server's error message
        throw new Error(data.error || "Upload failed");
      }

      // ✅ Success!
      setResult(data);
      setSelectedFile(null);
      setPreviewUrl(null);

      // Reset the file input so the same file can be re-uploaded
      if (fileInputRef.current) fileInputRef.current.value = "";

    } catch (err) {
      setError(err.message);
    } finally {
      // This runs whether the request succeeded or failed
      setUploading(false);
    }
  };

  // ─────────────────────────────────────────
  // Clear everything and start over
  // ─────────────────────────────────────────
  const handleClear = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ─────────────────────────────────────────
  // JSX — what the component renders
  // ─────────────────────────────────────────
  return (
    <div className="uploader-card">

      {/* Card Title */}
      <h2 className="uploader-title">{title}</h2>

      {/* ── Drop Zone ── */}
      <div
        className={`drop-zone ${isDragging ? "dragging" : ""} ${selectedFile ? "has-file" : ""}`}
        onClick={() => fileInputRef.current?.click()} // click the hidden input
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Hidden file input — triggered by clicking the drop zone */}
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          style={{ display: "none" }} // hidden, we use the drop zone UI instead
        />

        {/* Show preview if an image is selected */}
        {previewUrl ? (
          <div className="preview-container">
            <img src={previewUrl} alt="Preview" className="preview-image" />
            <p className="preview-name">{selectedFile?.name}</p>
            <p className="preview-size">
              {(selectedFile?.size / 1024).toFixed(1)} KB
            </p>
          </div>
        ) : (
          <div className="drop-zone-placeholder">
            <span className="drop-icon">📂</span>
            <p className="drop-text">
              {isDragging ? "Drop it!" : "Click or drag a file here"}
            </p>
            <p className="drop-hint">
              Supports: JPG, PNG, GIF, WEBP, PDF · Max 5MB
            </p>
          </div>
        )}
      </div>

      {/* ── Action Buttons ── */}
      <div className="button-group">
        <button
          className="btn btn-upload"
          onClick={handleUpload}
          disabled={!selectedFile || uploading}
        >
          {uploading ? "Uploading..." : "⬆ Upload"}
        </button>

        {(selectedFile || result || error) && (
          <button className="btn btn-clear" onClick={handleClear}>
            ✕ Clear
          </button>
        )}
      </div>

      {/* ── Success Message ── */}
      {result && (
        <div className="alert alert-success">
          <p className="alert-title">✅ {result.message}</p>
          <div className="file-info">
            <span>📄 {result.file?.name}</span>
            <span>📦 {result.file?.size}</span>
            <span>🔗 <a href={`${API_BASE}${result.file?.url}`} target="_blank" rel="noreferrer">View File</a></span>
          </div>
        </div>
      )}

      {/* ── Error Message ── */}
      {error && (
        <div className="alert alert-error">
          <p>❌ {error}</p>
        </div>
      )}
    </div>
  );
}

export default FileUploader;