import React from 'react';
import { usePixelForge } from '../hooks/usePixelForge.js';
import { Header } from '../components/Header.jsx';
import { UploadPanel } from '../components/UploadPanel.jsx';
import { CanvasPanel } from '../components/CanvasPanel.jsx';
import { HistoryPanel } from '../components/HistoryPanel.jsx';
import { EffectModePanel } from '../components/EffectModePanel.jsx';
import { ParametersPanel } from '../components/ParametersPanel.jsx';
import { PalettePanel } from '../components/PalettePanel.jsx';
import { OptionsPanel } from '../components/OptionsPanel.jsx';
import { ActionsPanel } from '../components/ActionsPanel.jsx';
import { Toast } from '../components/Toast.jsx';

export function Home() {
  const {
    canvasRef,
    hasImage,
    dimensions,
    mode,
    pixelSize,
    colorDepth,
    contrast,
    brightness,
    saturation,
    gray,
    scan,
    vig,
    auto,
    palettes,
    activePaletteIndex,
    downloadFmt,
    history,
    isLoading,
    toast,
    loadFile,
    triggerApply,
    handleDownload,
    handleReset,
    loadHistoryThumb,
    handleModeChange,
    handlePixelSizeChange,
    handleColorDepthChange,
    handleContrastChange,
    handleBrightnessChange,
    handleSaturationChange,
    handlePaletteSelect,
    handleToggle,
    setDownloadFmt,
  } = usePixelForge();

  const activePaletteName = palettes[activePaletteIndex]?.name || 'Custom';

  return (
    <>
      <div className="wrapper">
        <Header />

        <div className="main-grid">
          {/* LEFT COLUMN: Upload + Canvas + History */}
          <div className="left-col">
            <UploadPanel onFileSelected={loadFile} />
            <CanvasPanel
              canvasRef={canvasRef}
              hasImage={hasImage}
              dimensions={dimensions}
              pixelSize={pixelSize}
              activePaletteName={activePaletteName}
              mode={mode}
              isLoading={isLoading}
            />
            <HistoryPanel history={history} onSelectThumb={loadHistoryThumb} />
          </div>

          {/* RIGHT COLUMN: Controls Sidebar */}
          <div className="controls">
            <EffectModePanel currentMode={mode} onSelectMode={handleModeChange} />
            <ParametersPanel
              pixelSize={pixelSize}
              colorDepth={colorDepth}
              contrast={contrast}
              brightness={brightness}
              saturation={saturation}
              onPixelSizeChange={handlePixelSizeChange}
              onColorDepthChange={handleColorDepthChange}
              onContrastChange={handleContrastChange}
              onBrightnessChange={handleBrightnessChange}
              onSaturationChange={handleSaturationChange}
            />
            <PalettePanel
              palettes={palettes}
              activeIndex={activePaletteIndex}
              onSelectPalette={handlePaletteSelect}
            />
            <OptionsPanel
              gray={gray}
              scan={scan}
              vig={vig}
              auto={auto}
              onToggle={handleToggle}
            />
            <ActionsPanel
              downloadFmt={downloadFmt}
              onSelectFormat={setDownloadFmt}
              onApply={triggerApply}
              onDownload={handleDownload}
              onReset={handleReset}
            />
          </div>
        </div>
      </div>

      <Toast text={toast.text} show={toast.show} />
    </>
  );
}
