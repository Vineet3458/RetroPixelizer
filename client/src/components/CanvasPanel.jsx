import React from 'react';

export function CanvasPanel({
  canvasRef,
  hasImage,
  dimensions,
  pixelSize,
  activePaletteName,
  mode,
  isLoading,
}) {
  return (
    <div className="panel">
      <div className="panel-header">
        <span className="dot"></span>OUTPUT RENDER
      </div>
      <div className="canvas-wrap" id="canvasWrap">
        {!hasImage && (
          <p className="canvas-placeholder" id="placeholder">
            ▸ AWAITING INPUT ◂
          </p>
        )}
        <canvas
          ref={canvasRef}
          id="canvas"
          style={{ display: hasImage ? 'block' : 'none' }}
        />
        <div className={`loading-overlay ${isLoading ? 'show' : ''}`} id="loadingOverlay">
          <div className="loader"></div>
          <p className="loading-text">PROCESSING...</p>
        </div>
      </div>
      <div className="stats-bar">
        <div className="stat">
          DIMENSIONS
          <span className="stat-val" id="statDim">
            {hasImage ? `${dimensions.width}×${dimensions.height}` : '—'}
          </span>
        </div>
        <div className="stat">
          PIXEL SIZE
          <span className="stat-val" id="statPx">
            {hasImage ? `${pixelSize}px` : '—'}
          </span>
        </div>
        <div className="stat">
          PALETTE
          <span className="stat-val" id="statPal">
            {hasImage ? activePaletteName.toUpperCase() : '—'}
          </span>
        </div>
        <div className="stat">
          MODE
          <span className="stat-val" id="statMode">
            {hasImage ? mode.toUpperCase() : '—'}
          </span>
        </div>
      </div>
    </div>
  );
}
