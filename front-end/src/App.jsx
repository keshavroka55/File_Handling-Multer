/**
 * ============================================
 * src/App.jsx
 * ============================================
 * Root component of our React app.
 * Renders the FileUploader and FileLister.
 */

import FileUploader from "./components/FileUploader";
import FileLister   from "./components/FileLister";
import "./App.css";

function App() {
  return (
    <div className="app">

      {/* Page Header */}
      <header className="app-header">
        <h1>📁 File Handling with Multer </h1>
        <p>Built with Express + Multer + React + Vite</p>
      </header>

      {/* Main Content */}
      <main className="app-main">

        {/* Left column: two upload widgets */}
        <div className="upload-column">

          {/* Upload an avatar */}
          <FileUploader
            uploadType="avatar"
            title="👤 Upload Avatar"
            accept="image/*"
          />
        </div>

        {/* Right column: file browser */}
        <div className="list-column">
          <FileLister />
        </div>

      </main>
    </div>
  );
}

export default App;