import React from 'react';

function getPct(val, min, max) {
  return `${((val - min) / (max - min)) * 100}%`;
}

export function ParametersPanel({
  pixelSize,
  colorDepth,
  contrast,
  brightness,
  saturation,
  onPixelSizeChange,
  onColorDepthChange,
  onContrastChange,
  onBrightnessChange,
  onSaturationChange,
}) {
  return (
    <div className="panel">
      <div className="panel-header">
        <span className="dot"></span>PARAMETERS
      </div>
      <div className="slider-group">
        <div className="slider-item">
          <div className="slider-label">
            Pixel Size <span className="slider-val" id="pixelSizeVal">{pixelSize}</span>
          </div>
          <input
            type="range"
            id="pixelSize"
            min="2"
            max="40"
            value={pixelSize}
            style={{ '--pct': getPct(pixelSize, 2, 40) }}
            onChange={(e) => onPixelSizeChange(Number(e.target.value))}
          />
        </div>

        <div className="slider-item">
          <div className="slider-label">
            Color Depth <span className="slider-val" id="colorDepthVal">{colorDepth}</span>
          </div>
          <input
            type="range"
            id="colorDepth"
            min="2"
            max="32"
            value={colorDepth}
            style={{ '--pct': getPct(colorDepth, 2, 32) }}
            onChange={(e) => onColorDepthChange(Number(e.target.value))}
          />
        </div>

        <div className="slider-item">
          <div className="slider-label">
            Contrast <span className="slider-val" id="contrastVal">{contrast}</span>
          </div>
          <input
            type="range"
            id="contrastSlider"
            min="0"
            max="200"
            value={contrast}
            style={{ '--pct': getPct(contrast, 0, 200) }}
            onChange={(e) => onContrastChange(Number(e.target.value))}
          />
        </div>

        <div className="slider-item">
          <div className="slider-label">
            Brightness <span className="slider-val" id="brightnessVal">{brightness}</span>
          </div>
          <input
            type="range"
            id="brightnessSlider"
            min="0"
            max="200"
            value={brightness}
            style={{ '--pct': getPct(brightness, 0, 200) }}
            onChange={(e) => onBrightnessChange(Number(e.target.value))}
          />
        </div>

        <div className="slider-item">
          <div className="slider-label">
            Saturation <span className="slider-val" id="saturationVal">{saturation}</span>
          </div>
          <input
            type="range"
            id="saturationSlider"
            min="0"
            max="300"
            value={saturation}
            style={{ '--pct': getPct(saturation, 0, 300) }}
            onChange={(e) => onSaturationChange(Number(e.target.value))}
          />
        </div>
      </div>
    </div>
  );
}
