import { useState, useRef, useEffect, useCallback } from 'react';
import { PALETTES } from '../utils/palettes.js';
import { runEffect } from '../utils/effects.js';
import { apiService } from '../services/api.js';

export function usePixelForge() {
  const canvasRef = useRef(null);
  const originalImageDataRef = useRef(null);
  const imgRef = useRef(null);
  const toastTimerRef = useRef(null);

  // Palettes list
  const [palettes, setPalettes] = useState(PALETTES);
  const [activePaletteIndex, setActivePaletteIndex] = useState(0);

  // Loaded image info
  const [hasImage, setHasImage] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [fileName, setFileName] = useState('image');

  // Parameters
  const [mode, setMode] = useState('pixel');
  const [pixelSize, setPixelSize] = useState(12);
  const [colorDepth, setColorDepth] = useState(8);
  const [contrast, setContrast] = useState(100);
  const [brightness, setBrightness] = useState(100);
  const [saturation, setSaturation] = useState(100);

  // Options toggles
  const [gray, setGray] = useState(false);
  const [scan, setScan] = useState(false);
  const [vig, setVig] = useState(false);
  const [auto, setAuto] = useState(true);

  // Format and UI state
  const [downloadFmt, setDownloadFmt] = useState('png');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [toast, setToast] = useState({ text: '', show: false });

  // Fetch presets from backend if available on mount
  useEffect(() => {
    let isMounted = true;
    apiService.getPresets().then((serverPresets) => {
      if (isMounted && serverPresets && serverPresets.length > 0) {
        setPalettes(serverPresets);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const showToast = useCallback((msg) => {
    setToast({ text: msg, show: true });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast({ text: '', show: false });
    }, 2500);
  }, []);

  const renderEffect = useCallback(
    (currentSettings) => {
      const canvas = canvasRef.current;
      const img = imgRef.current;
      if (!canvas || !img) return;

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      canvas.width = img.width;
      canvas.height = img.height;

      const stateForEffect = {
        img,
        mode: currentSettings?.mode ?? mode,
        pixelSize: currentSettings?.pixelSize ?? pixelSize,
        colorDepth: currentSettings?.colorDepth ?? colorDepth,
        contrast: currentSettings?.contrast ?? contrast,
        brightness: currentSettings?.brightness ?? brightness,
        saturation: currentSettings?.saturation ?? saturation,
        palette: (currentSettings?.palettes ?? palettes)[currentSettings?.activePaletteIndex ?? activePaletteIndex]?.colors,
        gray: currentSettings?.gray ?? gray,
        scan: currentSettings?.scan ?? scan,
        vig: currentSettings?.vig ?? vig,
      };

      runEffect(ctx, canvas, stateForEffect);

      // Save history entry (max 8)
      try {
        const thumbSrc = canvas.toDataURL('image/jpeg', 0.4);
        const newEntry = {
          id: Date.now() + Math.random(),
          src: thumbSrc,
          mode: (currentSettings?.mode ?? mode).toUpperCase(),
        };

        setHistory((prev) => [newEntry, ...prev.slice(0, 7)]);

        // Optionally persist to backend
        apiService.saveHistoryItem({
          fileName,
          mode: stateForEffect.mode,
          pixelSize: stateForEffect.pixelSize,
          colorDepth: stateForEffect.colorDepth,
          contrast: stateForEffect.contrast,
          brightness: stateForEffect.brightness,
          saturation: stateForEffect.saturation,
          palette: (currentSettings?.palettes ?? palettes)[currentSettings?.activePaletteIndex ?? activePaletteIndex]?.name || 'Custom',
          gray: stateForEffect.gray,
          scan: stateForEffect.scan,
          vig: stateForEffect.vig,
          format: downloadFmt,
          thumbnail: thumbSrc,
        });
      } catch {
        // history save failure ignored
      }
    },
    [
      mode,
      pixelSize,
      colorDepth,
      contrast,
      brightness,
      saturation,
      palettes,
      activePaletteIndex,
      gray,
      scan,
      vig,
      fileName,
      downloadFmt,
    ]
  );

  const triggerApply = useCallback(
    (overrideSettings) => {
      if (!imgRef.current) return;
      setIsLoading(true);

      setTimeout(() => {
        renderEffect(overrideSettings);
        setIsLoading(false);
      }, 50);
    },
    [renderEffect]
  );

  const loadFile = useCallback(
    (file) => {
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        showToast('PLEASE SELECT AN IMAGE');
        return;
      }

      setFileName(file.name.replace(/\.[^/.]+$/, ''));
      const reader = new FileReader();

      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          imgRef.current = img;
          setHasImage(true);
          setDimensions({ width: img.width, height: img.height });

          const canvas = canvasRef.current;
          if (canvas) {
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            ctx.drawImage(img, 0, 0);
            originalImageDataRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
          }

          showToast('IMAGE LOADED ✓');

          if (auto) {
            setTimeout(() => {
              triggerApply();
            }, 60);
          }
        };
        img.src = ev.target.result;
      };

      reader.readAsDataURL(file);
    },
    [auto, showToast, triggerApply]
  );

  const handleDownload = useCallback(() => {
    if (!imgRef.current || !canvasRef.current) {
      showToast('NO IMAGE LOADED');
      return;
    }

    const canvas = canvasRef.current;
    const fmt = downloadFmt;
    const link = document.createElement('a');
    link.download = `pixelforge-${mode}-${Date.now()}.${fmt}`;
    link.href = canvas.toDataURL(`image/${fmt}`, fmt === 'jpeg' ? 0.92 : 1);
    link.click();

    showToast(`SAVED AS ${fmt.toUpperCase()} ✓`);
  }, [downloadFmt, mode, showToast]);

  const handleReset = useCallback(() => {
    const canvas = canvasRef.current;
    const original = originalImageDataRef.current;
    const img = imgRef.current;

    if (!img || !original || !canvas) return;

    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.putImageData(original, 0, 0);
    showToast('RESET ✓');
  }, [showToast]);

  const loadHistoryThumb = useCallback((entry) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const tmp = new Image();
    tmp.onload = () => {
      canvas.width = tmp.width;
      canvas.height = tmp.height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(tmp, 0, 0);
    };
    tmp.src = entry.src;
  }, []);

  // Handlers that respect auto-apply
  const handleModeChange = useCallback(
    (newMode) => {
      setMode(newMode);
      if (auto && imgRef.current) {
        triggerApply({ mode: newMode });
      }
    },
    [auto, triggerApply]
  );

  const handlePixelSizeChange = useCallback(
    (val) => {
      setPixelSize(val);
      if (auto && imgRef.current) {
        triggerApply({ pixelSize: val });
      }
    },
    [auto, triggerApply]
  );

  const handleColorDepthChange = useCallback(
    (val) => {
      setColorDepth(val);
      if (auto && imgRef.current) {
        triggerApply({ colorDepth: val });
      }
    },
    [auto, triggerApply]
  );

  const handleContrastChange = useCallback(
    (val) => {
      setContrast(val);
      if (auto && imgRef.current) {
        triggerApply({ contrast: val });
      }
    },
    [auto, triggerApply]
  );

  const handleBrightnessChange = useCallback(
    (val) => {
      setBrightness(val);
      if (auto && imgRef.current) {
        triggerApply({ brightness: val });
      }
    },
    [auto, triggerApply]
  );

  const handleSaturationChange = useCallback(
    (val) => {
      setSaturation(val);
      if (auto && imgRef.current) {
        triggerApply({ saturation: val });
      }
    },
    [auto, triggerApply]
  );

  const handlePaletteSelect = useCallback(
    (index) => {
      setActivePaletteIndex(index);
      if (auto && imgRef.current) {
        triggerApply({ activePaletteIndex: index });
      }
    },
    [auto, triggerApply]
  );

  const handleToggle = useCallback(
    (key) => {
      if (key === 'gray') {
        setGray((prev) => {
          const next = !prev;
          if (auto && imgRef.current) triggerApply({ gray: next });
          return next;
        });
      } else if (key === 'scan') {
        setScan((prev) => {
          const next = !prev;
          if (auto && imgRef.current) triggerApply({ scan: next });
          return next;
        });
      } else if (key === 'vig') {
        setVig((prev) => {
          const next = !prev;
          if (auto && imgRef.current) triggerApply({ vig: next });
          return next;
        });
      } else if (key === 'auto') {
        setAuto((prev) => !prev);
      }
    },
    [auto, triggerApply]
  );

  return {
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
    triggerApply: () => triggerApply(),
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
  };
}
