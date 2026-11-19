import React from 'react';

const FORMATS = [
  { id: 'png', label: 'PNG' },
  { id: 'jpeg', label: 'JPG' },
  { id: 'webp', label: 'WEBP' },
];

export function ActionsPanel({
  downloadFmt,
  onSelectFormat,
  onApply,
  onDownload,
  onReset,
}) {
  return (
    <div className="panel">
      <div className="panel-header">
        <span className="dot"></span>ACTIONS
      </div>
      <div className="action-area">
        <div className="progress-bar-wrap" id="progressWrap">
          <div className="progress-label">RENDERING...</div>
          <div className="progress-bar">
            <div className="progress-fill" id="progressFill"></div>
          </div>
        </div>
        <button className="btn-primary" id="applyBtn" onClick={onApply}>
          ⚙ APPLY EFFECT
        </button>
        <div className="section-label" style={{ padding: '4px 0 6px' }}>
          DOWNLOAD FORMAT
        </div>
        <div className="fmt-row">
          {FORMATS.map((fmt) => (
            <button
              key={fmt.id}
              className={`fmt-btn ${downloadFmt === fmt.id ? 'active' : ''}`}
              data-fmt={fmt.id}
              onClick={() => onSelectFormat(fmt.id)}
            >
              {fmt.label}
            </button>
          ))}
        </div>
        <button className="btn-secondary" id="downloadBtn" onClick={onDownload}>
          ↓ SAVE IMAGE
        </button>
        <button className="btn-danger" id="resetBtn" onClick={onReset}>
          ✕ RESET
        </button>
      </div>
    </div>
  );
}
