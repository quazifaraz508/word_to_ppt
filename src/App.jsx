import React, { useState } from 'react';
import './App.css';

// API Base URL from environment variable
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

function App() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, uploading, converting, success, error
  const [downloadUrl, setDownloadUrl] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showColorSettings, setShowColorSettings] = useState(false);

  // Color preferences with defaults
  const [colors, setColors] = useState({
    questionEnglish: '#8A2BE2',  // Violet
    questionHindi: '#FF0000',     // Red
    optionEnglish: '#000000',     // black
    optionHindi: '#ad15c1'
  });

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setStatus('idle');
      setErrorMsg('');
      setDownloadUrl(null);
      setPreviewData(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setStatus('idle');
      setErrorMsg('');
    }
  };

  const handleConvert = async () => {
    if (!file) return;

    setStatus('converting');
    setErrorMsg('');

    const formData = new FormData();
    formData.append('file', file);

    // Add color preferences
    formData.append('question_english_color', colors.questionEnglish);
    formData.append('question_hindi_color', colors.questionHindi);
    formData.append('option_english_color', colors.optionEnglish);
    formData.append('option_hindi_color', colors.optionHindi);

    try {
      const response = await fetch(`${API_BASE_URL}/api/convert/`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setDownloadUrl(data.download_url);
        setPreviewData(data.preview_data);
        setStatus('success');
      } else {
        throw new Error(data.error || 'Conversion failed');
      }
    } catch (err) {
      console.error(err);
      setStatus('error');
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1 className="logo">Teaching Pariksha</h1>
        <p className="tagline">Turn Word into PPT</p>
      </header>

      {/* Color Settings Panel */}
      <div className="color-settings-container">
        <button
          className="color-toggle-btn"
          onClick={() => setShowColorSettings(!showColorSettings)}
        >
          🎨 {showColorSettings ? 'Hide' : 'Show'} Color Settings
        </button>

        {showColorSettings && (
          <div className="color-settings">
            <h3 className="color-settings-title">Customize PPT Colors</h3>
            <div className="color-grid">
              <div className="color-picker-group">
                <label htmlFor="questionEnglish">Question (English)</label>
                <div className="color-input-wrapper">
                  <input
                    type="color"
                    id="questionEnglish"
                    value={colors.questionEnglish}
                    onChange={(e) => setColors({ ...colors, questionEnglish: e.target.value })}
                    className="color-input"
                  />
                  <span className="color-value">{colors.questionEnglish}</span>
                </div>
              </div>

              <div className="color-picker-group">
                <label htmlFor="questionHindi">Question (Hindi)</label>
                <div className="color-input-wrapper">
                  <input
                    type="color"
                    id="questionHindi"
                    value={colors.questionHindi}
                    onChange={(e) => setColors({ ...colors, questionHindi: e.target.value })}
                    className="color-input"
                  />
                  <span className="color-value">{colors.questionHindi}</span>
                </div>
              </div>

              <div className="color-picker-group">
                <label htmlFor="optionEnglish">Options (English)</label>
                <div className="color-input-wrapper">
                  <input
                    type="color"
                    id="optionEnglish"
                    value={colors.optionEnglish}
                    onChange={(e) => setColors({ ...colors, optionEnglish: e.target.value })}
                    className="color-input"
                  />
                  <span className="color-value">{colors.optionEnglish}</span>
                </div>
              </div>

              <div className="color-picker-group">
                <label htmlFor="optionHindi">Options (Hindi)</label>
                <div className="color-input-wrapper">
                  <input
                    type="color"
                    id="optionHindi"
                    value={colors.optionHindi}
                    onChange={(e) => setColors({ ...colors, optionHindi: e.target.value })}
                    className="color-input"
                  />
                  <span className="color-value">{colors.optionHindi}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="main-content">
        <div className="upload-container" style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
          <div className="upload-card">
            {status === 'idle' || status === 'error' ? (
              <div
                className="drop-zone"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => document.getElementById('fileInput').click()}
              >
                <input
                  type="file"
                  id="fileInput"
                  accept=".docx"
                  hidden
                  onChange={handleFileChange}
                />

                {file ? (
                  <div className="file-preview">
                    <FileIcon />
                    <span className="file-name">{file.name}</span>
                  </div>
                ) : (
                  <>
                    <UploadIcon />
                    <span className="upload-label">Click or Drag & Drop</span>
                    <span className="upload-sublabel">Supported format: .docx</span>
                  </>
                )}

                {file && (
                  <button className="cta-button" onClick={(e) => {
                    e.stopPropagation(); // Prevent re-opening file dialog
                    handleConvert();
                  }}>
                    Generate PPT
                  </button>
                )}
              </div>
            ) : null}

            {status === 'converting' && (
              <div className="loading-container">
                <div className="spinner"></div>
                <p>Crafting your slides...</p>
              </div>
            )}

            {status === 'success' && (
              <div className="success-message">
                <CheckIcon />
                <h3>Presentation Ready!</h3>
                <p>Your file has been successfully converted.</p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem', flexWrap: 'wrap' }}>
                  <a href={downloadUrl} className="cta-button" style={{ textDecoration: 'none' }}>
                    Download PPT
                  </a>
                  {previewData && (
                    <button
                      className="cta-button"
                      style={{ background: 'transparent', border: '1px solid var(--primary-light)' }}
                      onClick={() => setShowPreview(true)}
                    >
                      Preview Slides
                    </button>
                  )}
                </div>
                <button
                  style={{ display: 'block', margin: '1.5rem auto 0', background: 'none', border: 'none', color: '#666', cursor: 'pointer' }}
                  onClick={() => {
                    setFile(null);
                    setStatus('idle');
                    setDownloadUrl(null);
                    setPreviewData(null);
                  }}
                >
                  Convert Another
                </button>
              </div>
            )}

            {status === 'error' && (
              <div className="error-message">
                <p>Oops! Something went wrong.</p>
                <p>{errorMsg}</p>
                <button onClick={() => setStatus('idle')} style={{ marginTop: '0.5rem' }}>Try Again</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {showPreview && previewData && (
        <div className="preview-overlay" onClick={() => setShowPreview(false)}>
          <div className="preview-modal" onClick={e => e.stopPropagation()}>
            <div className="preview-header">
              <h2>Slide Preview ({previewData.length} Slides)</h2>
              <button className="close-btn" onClick={() => setShowPreview(false)}>&times;</button>
            </div>
            <div className="preview-body">
              {previewData.map((slide, index) => (
                <div key={index} className="slide-preview-card">
                  <div className="slide-number">Slide {index + 1}</div>
                  <div className="slide-title">{slide.question_text || "No Question Text"}</div>
                  {slide.options && slide.options.length > 0 && (
                    <div className="slide-options">
                      {slide.options.map((opt, i) => (
                        <div key={i} className="slide-option">
                          <strong>{opt.key}.</strong> {opt.text}
                        </div>
                      ))}
                    </div>
                  )}
                  {slide.answer && <div className="slide-answer">Answer: {slide.answer}</div>}
                  {slide.images && slide.images.length > 0 && (
                    <div style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#aaa' }}>
                      Contains {slide.images.length} Image(s)
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <footer className="footer">
        &copy; {new Date().getFullYear()} Teaching Pariksha.
      </footer>
    </div>
  );
}

// Simple SVG Icons components to avoid dependencies
const UploadIcon = () => (
  <svg className="icon-placeholder" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const FileIcon = () => (
  <svg className="file-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
);

const CheckIcon = () => (
  <svg className="success-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

export default App;
