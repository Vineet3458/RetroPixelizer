import { useState, useRef, useEffect, useCallback } from 'react';
import { PALETTES } from '../utils/palettes.js';
import { runEffect } from '../utils/effects.js';
import { apiService } from '../services/api.js';

export function usePixelForge() {
  const canvasRef = useRef(null);
  const originalImageDataRef = useRef(null);
  const imgRef = useRef(null);
  const toastTimerRef = useRef(null);
  const applyTimeoutRef = useRef(null);
  const dbPersistTimerRef = useRef(null);

  // Palettes list
  const [palettes, setPalettes] = useState(PALETTES);
  const [activePaletteIndex, setActivePaletteIndex] = useState(0);

  // Loaded image info
  const [hasImage, setHasImage] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [fileName, setFileName] = useState('image');

  // Stats activation tracking (matches original where dim starts —, px starts —, pal starts GameBoy, mode starts —)
  const [statPxSet, setStatPxSet] = useState(false);
  const [statModeSet, setStatModeSet] = useState(false);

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

  // Synchronous ref to prevent stale closures and race conditions
  const stateRef = useRef({
    mode: 'pixel',
    pixelSize: 12,
    colorDepth: 8,
    contrast: 100,
    brightness: 100,
    saturation: 100,
    gray: false,
    scan: false,
    vig: false,
    auto: true,
    activePaletteIndex: 0,
    palettes: PALETTES,
    downloadFmt: 'png',
    fileName: 'image',
  });

  // Keep stateRef in sync
  stateRef.current = {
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
    activePaletteIndex,
    palettes,
    downloadFmt,
    fileName,
  };

  // Fetch presets from backend if available on mount
  useEffect(() => {
    let isMounted = true;
    apiService.getPresets().then((serverPresets) => {
      if (isMounted && serverPresets && serverPresets.length > 0) {
        setPalettes(serverPresets);
        stateRef.current.palettes = serverPresets;
      }
    });
    return () => {
      isMounted = false;
      if (applyTimeoutRef.current) clearTimeout(applyTimeoutRef.current);
      if (dbPersistTimerRef.current) clearTimeout(dbPersistTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((msg) => {
    setToast({ text: msg, show: true });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast({ text: '', show: false });
    }, 2500);
  }, []);

  // Debounced backend history persistence (prevents 429 rate limit DOS when dragging sliders)
  const persistHistoryToBackend = useCallback((itemData, immediate = false) => {
    if (dbPersistTimerRef.current) {
      clearTimeout(dbPersistTimerRef.current);
      dbPersistTimerRef.current = null;
    }

    const executeSave = () => {
      apiService.saveHistoryItem(itemData).catch(() => {});
    };

    if (immediate) {
      executeSave();
    } else {
      dbPersistTimerRef.current = setTimeout(executeSave, 500);
    }
  }, []);

  const renderEffect = useCallback(
    (immediatePersist = false) => {
      const canvas = canvasRef.current;
      const img = imgRef.current;
      if (!canvas || !img) return;

      const current = stateRef.current;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      canvas.width = img.width;
      canvas.height = img.height;

      const activePalette = current.palettes[current.activePaletteIndex];
      const stateForEffect = {
        img,
        mode: current.mode,
        pixelSize: current.pixelSize,
        colorDepth: current.colorDepth,
        contrast: current.contrast,
        brightness: current.brightness,
        saturation: current.saturation,
        palette: activePalette?.colors || null,
        gray: current.gray,
        scan: current.scan,
        vig: current.vig,
      };

      runEffect(ctx, canvas, stateForEffect);

      // Save history thumbnail in client memory (max 8, matching original app)
      try {
        const thumbSrc = canvas.toDataURL('image/jpeg', 0.4);
        const newEntry = {
          id: Date.now() + Math.random(),
          src: thumbSrc,
          mode: current.mode.toUpperCase(),
        };

        setHistory((prev) => [newEntry, ...prev.slice(0, 7)]);

        // Persist conversion record to backend (debounced during sliders, immediate on action)
        persistHistoryToBackend(
          {
            fileName: current.fileName,
            mode: current.mode,
            pixelSize: current.pixelSize,
            colorDepth: current.colorDepth,
            contrast: current.contrast,
            brightness: current.brightness,
            saturation: current.saturation,
            palette: activePalette?.name || 'Custom',
            gray: current.gray,
            scan: current.scan,
            vig: current.vig,
            format: current.downloadFmt,
            thumbnail: thumbSrc,
          },
          immediatePersist
        );
      } catch {
        // Thumbnail generation failure ignored
      }
    },
    [persistHistoryToBackend]
  );

  const triggerApply = useCallback(
    (immediatePersist = false) => {
      if (!imgRef.current) return;
      setIsLoading(true);

      if (applyTimeoutRef.current) {
        clearTimeout(applyTimeoutRef.current);
      }

      applyTimeoutRef.current = setTimeout(() => {
        renderEffect(immediatePersist);
        setStatPxSet(true);
        setStatModeSet(true);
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

      const strippedName = file.name.replace(/\.[^/.]+$/, '');
      setFileName(strippedName);
      stateRef.current.fileName = strippedName;

      const reader = new FileReader();

      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          imgRef.current = img;
          setHasImage(true);
          setDimensions({ width: img.width, height: img.height });
          setStatPxSet(true);
          setStatModeSet(true);

          const canvas = canvasRef.current;
          if (canvas) {
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            ctx.drawImage(img, 0, 0);
            originalImageDataRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
          }

          showToast('IMAGE LOADED ✓');

          if (stateRef.current.auto) {
            setTimeout(() => {
              triggerApply(true);
            }, 60);
          }
        };
        img.src = ev.target.result;
      };

      reader.readAsDataURL(file);
    },
    [showToast, triggerApply]
  );

  const handleDownload = useCallback(() => {
    if (!imgRef.current || !canvasRef.current) {
      showToast('NO IMAGE LOADED');
      return;
    }

    const canvas = canvasRef.current;
    const current = stateRef.current;
    const fmt = current.downloadFmt;
    const link = document.createElement('a');
    link.download = `pixelforge-${current.mode}-${Date.now()}.${fmt}`;
    link.href = canvas.toDataURL(`image/${fmt}`, fmt === 'jpeg' ? 0.92 : 1);
    link.click();

    showToast(`SAVED AS ${fmt.toUpperCase()} ✓`);

    // Persist finalized export record to backend immediately
    persistHistoryToBackend(
      {
        fileName: current.fileName,
        mode: current.mode,
        pixelSize: current.pixelSize,
        colorDepth: current.colorDepth,
        contrast: current.contrast,
        brightness: current.brightness,
        saturation: current.saturation,
        palette: current.palettes[current.activePaletteIndex]?.name || 'Custom',
        gray: current.gray,
        scan: current.scan,
        vig: current.vig,
        format: fmt,
        thumbnail: canvas.toDataURL('image/jpeg', 0.4),
      },
      true
    );
  }, [showToast, persistHistoryToBackend]);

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

  // Controls handlers
  const handleModeChange = useCallback(
    (newMode) => {
      setMode(newMode);
      setStatModeSet(true);
      stateRef.current.mode = newMode;
      if (stateRef.current.auto && imgRef.current) {
        triggerApply();
      }
    },
    [triggerApply]
  );

  const handlePixelSizeChange = useCallback(
    (val) => {
      setPixelSize(val);
      setStatPxSet(true);
      stateRef.current.pixelSize = val;
      if (stateRef.current.auto && imgRef.current) {
        triggerApply();
      }
    },
    [triggerApply]
  );

  const handleColorDepthChange = useCallback(
    (val) => {
      setColorDepth(val);
      stateRef.current.colorDepth = val;
      if (stateRef.current.auto && imgRef.current) {
        triggerApply();
      }
    },
    [triggerApply]
  );

  const handleContrastChange = useCallback(
    (val) => {
      setContrast(val);
      stateRef.current.contrast = val;
      if (stateRef.current.auto && imgRef.current) {
        triggerApply();
      }
    },
    [triggerApply]
  );

  const handleBrightnessChange = useCallback(
    (val) => {
      setBrightness(val);
      stateRef.current.brightness = val;
      if (stateRef.current.auto && imgRef.current) {
        triggerApply();
      }
    },
    [triggerApply]
  );

  const handleSaturationChange = useCallback(
    (val) => {
      setSaturation(val);
      stateRef.current.saturation = val;
      if (stateRef.current.auto && imgRef.current) {
        triggerApply();
      }
    },
    [triggerApply]
  );

  const handlePaletteSelect = useCallback(
    (index) => {
      setActivePaletteIndex(index);
      stateRef.current.activePaletteIndex = index;
      if (stateRef.current.auto && imgRef.current) {
        triggerApply();
      }
    },
    [triggerApply]
  );

  const handleToggle = useCallback(
    (key) => {
      if (key === 'gray') {
        const next = !stateRef.current.gray;
        stateRef.current.gray = next;
        setGray(next);
        if (stateRef.current.auto && imgRef.current) triggerApply();
      } else if (key === 'scan') {
        const next = !stateRef.current.scan;
        stateRef.current.scan = next;
        setScan(next);
        if (stateRef.current.auto && imgRef.current) triggerApply();
      } else if (key === 'vig') {
        const next = !stateRef.current.vig;
        stateRef.current.vig = next;
        setVig(next);
        if (stateRef.current.auto && imgRef.current) triggerApply();
      } else if (key === 'auto') {
        const next = !stateRef.current.auto;
        stateRef.current.auto = next;
        setAuto(next);
      }
    },
    [triggerApply]
  );

  // Derived stats matching original behavior
  const activePaletteName = palettes[activePaletteIndex]?.name || 'GAMEBOY';
  const statPal = activePaletteName.toUpperCase();
  const statPx = statPxSet || hasImage ? `${pixelSize}px` : '—';
  const statMode = statModeSet || hasImage ? mode.toUpperCase() : '—';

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
    statPal,
    statPx,
    statMode,
    loadFile,
    triggerApply: () => triggerApply(true),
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
    setDownloadFmt: (fmt) => {
      setDownloadFmt(fmt);
      stateRef.current.downloadFmt = fmt;
    },
  };
}
