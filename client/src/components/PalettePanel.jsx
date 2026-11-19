import React from 'react';

export function PalettePanel({ palettes, activeIndex, onSelectPalette }) {
  return (
    <div className="panel">
      <div className="panel-header">
        <span className="dot"></span>COLOR PALETTE
      </div>
      <div className="palette-grid" id="paletteGrid">
        {palettes.map((p, i) => (
          <div
            key={p.name || i}
            className={`palette-swatch ${i === activeIndex ? 'active' : ''}`}
            title={p.name}
            style={{
              background: `linear-gradient(135deg, ${p.colors.slice(0, 4).join(', ')})`,
            }}
            onClick={() => onSelectPalette(i)}
          />
        ))}
      </div>
    </div>
  );
}
