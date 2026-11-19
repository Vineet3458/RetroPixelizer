import React from 'react';

const MODES = [
  { id: 'pixel', icon: '⬛', label: 'Pixel' },
  { id: 'dither', icon: '░', label: 'Dither' },
  { id: 'ascii', icon: '▓', label: 'ASCII' },
  { id: 'glitch', icon: '⚡', label: 'Glitch' },
  { id: 'mosaic', icon: '◈', label: 'Mosaic' },
  { id: 'halftone', icon: '◎', label: 'Halftone' },
];

export function EffectModePanel({ currentMode, onSelectMode }) {
  return (
    <div className="panel">
      <div className="panel-header">
        <span className="dot"></span>EFFECT MODE
      </div>
      <div className="mode-grid">
        {MODES.map((m) => (
          <button
            key={m.id}
            className={`mode-btn ${currentMode === m.id ? 'active' : ''}`}
            data-mode={m.id}
            onClick={() => onSelectMode(m.id)}
          >
            <span className="icon">{m.icon}</span>
            {m.label}
          </button>
        ))}
      </div>
    </div>
  );
}
