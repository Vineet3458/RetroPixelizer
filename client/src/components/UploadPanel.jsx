import React, { useState } from 'react';

export function UploadPanel({ onFileSelected }) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      onFileSelected(file);
    }
  };

  const handleChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onFileSelected(file);
    }
  };

  return (
    <div className="panel" id="uploadPanel">
      <div className="panel-header">
        <span className="dot"></span>INPUT FEED
      </div>
      <div
        className={`drop-zone ${isDragOver ? 'dragover' : ''}`}
        id="dropZone"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input type="file" id="upload" accept="image/*" onChange={handleChange} />
        <span className="drop-icon">⬡</span>
        <p className="drop-label">DROP IMAGE HERE</p>
        <p className="drop-sub">PNG · JPG · WEBP · GIF · BMP</p>
      </div>
    </div>
  );
}
