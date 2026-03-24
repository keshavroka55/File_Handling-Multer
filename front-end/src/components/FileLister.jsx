/**
 * ============================================
 * src/components/FileLister.jsx
 * ============================================
 * Fetches and displays all uploaded files
 * from the backend with a delete option.
 */

import { useState, useEffect } from "react";

const API_BASE = "http://localhost:4000";

function FileLister() {

  const [files,    setFiles]    = useState([]);   // array of file objects
  const [loading,  setLoading]  = useState(false);
  const [type,     setType]     = useState("avatar"); // which folder to show
  const [message,  setMessage]  = useState(null);

  // ─────────────────────────────────────────
  // useEffect runs when the component mounts
  // OR when "type" changes (re-fetch for new folder)
  // ─────────────────────────────────────────
  useEffect(() => {
    fetchFiles();
  }, [type]); // dependency array — re-run when "type" changes

  const fetchFiles = async () => {
    setLoading(true);
    try {
      // Fetch file list from backend
      // ?type=avatar tells the server which folder to list
      const res  = await fetch(`${API_BASE}/upload/files?type=${type}`);
      const data = await res.json();
      setFiles(data.files || []);
    } catch (err) {
      console.error("Failed to fetch files:", err);
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────
  // Delete a file by name
  // ─────────────────────────────────────────
  const handleDelete = async (filename) => {
    if (!confirm(`Delete "${filename}"?`)) return; // browser confirm dialog

    try {
      const res  = await fetch(`${API_BASE}/upload/files/${type}/${filename}`, {
        method: "DELETE",
      });
      const data = await res.json();

      setMessage(data.message);
      fetchFiles(); // refresh the list after deletion

      // Clear message after 3 seconds
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  return (
    <div className="lister-card">
      <h2 className="uploader-title">📋 Uploaded Files</h2>

      {/* Toggle between avatar and course files */}
      <div className="tab-group">
        <button
          className={`tab ${type === "avatar" ? "tab-active" : ""}`}
          onClick={() => setType("avatar")}
        >
          👤 Avatars
        </button>
      </div>

      {/* Success message after deletion */}
      {message && <div className="alert alert-success"><p>✅ {message}</p></div>}

      {/* File list */}
      {loading ? (
        <p className="loading-text">Loading files...</p>
      ) : files.length === 0 ? (
        <p className="empty-text">No files uploaded yet.</p>
      ) : (
        <ul className="file-list">
          {files.map((file) => (
            <li key={file.name} className="file-item">
              <div className="file-item-info">
                {/* Show thumbnail if it's an image */}
                <img
                  src={`${API_BASE}${file.url}`}
                  alt={file.name}
                  className="file-thumb"
                  onError={(e) => { e.target.style.display = "none"; }} // hide if not an image
                />
                <div>
                  <p className="file-item-name">{file.name}</p>
                  <p className="file-item-size">{file.size}</p>
                </div>
              </div>
              <button
                className="btn btn-delete"
                onClick={() => handleDelete(file.name)}
              >
                🗑️
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Manual refresh button */}
      <button className="btn btn-refresh" onClick={fetchFiles}>
        🔄 Refresh
      </button>
    </div>
  );
}

export default FileLister;