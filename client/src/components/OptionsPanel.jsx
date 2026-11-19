import React from 'react';

export function OptionsPanel({ gray, scan, vig, auto, onToggle }) {
  return (
    <div className="panel">
      <div className="panel-header">
        <span className="dot"></span>OPTIONS
      </div>
      <div className="toggles-group">
        <div className="toggle-row">
          Grayscale{' '}
          <div
            className={`toggle ${gray ? 'on' : ''}`}
            id="toggleGray"
            data-key="gray"
            onClick={() => onToggle('gray')}
          />
        </div>
        <div className="toggle-row">
          Scanlines{' '}
          <div
            className={`toggle ${scan ? 'on' : ''}`}
            id="toggleScan"
            data-key="scan"
            onClick={() => onToggle('scan')}
          />
        </div>
        <div className="toggle-row">
          Vignette{' '}
          <div
            className={`toggle ${vig ? 'on' : ''}`}
            id="toggleVig"
            data-key="vig"
            onClick={() => onToggle('vig')}
          />
        </div>
        <div className="toggle-row">
          Auto-Apply{' '}
          <div
            className={`toggle ${auto ? 'on' : ''}`}
            id="toggleAuto"
            data-key="auto"
            onClick={() => onToggle('auto')}
          />
        </div>
      </div>
    </div>
  );
}
