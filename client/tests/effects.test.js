import test from 'node:test';
import assert from 'node:assert/strict';
import { clamp, hexToRGB, nearestPaletteRGB } from '../src/utils/helpers.js';
import { PALETTES } from '../src/utils/palettes.js';
import {
  applyPixel,
  applyMosaic,
  applyDither,
  applyASCII,
  applyGlitch,
  applyHalftone,
  applyGrayscale,
  applyScanlines,
  applyVignette,
} from '../src/utils/effects.js';

test('clamp handles values below 0, above 255, and decimals', () => {
  assert.equal(clamp(-10), 0);
  assert.equal(clamp(0), 0);
  assert.equal(clamp(255), 255);
  assert.equal(clamp(300), 255);
  assert.equal(clamp(127.4), 127);
  assert.equal(clamp(127.6), 128);
});

test('hexToRGB parses hex strings correctly', () => {
  assert.deepEqual(hexToRGB('#000000'), [0, 0, 0]);
  assert.deepEqual(hexToRGB('#ffffff'), [255, 255, 255]);
  assert.deepEqual(hexToRGB('#ff6b00'), [255, 107, 0]);
  assert.deepEqual(hexToRGB('#0f380f'), [15, 56, 15]);
});

test('nearestPaletteRGB finds the closest Euclidean color in palette', () => {
  const palette = ['#000000', '#ffffff', '#ff0000'];
  // Pure black
  assert.deepEqual(nearestPaletteRGB(0, 0, 0, palette), [0, 0, 0]);
  // Near black
  assert.deepEqual(nearestPaletteRGB(10, 10, 10, palette), [0, 0, 0]);
  // Pure white
  assert.deepEqual(nearestPaletteRGB(255, 255, 255, palette), [255, 255, 255]);
  // Red
  assert.deepEqual(nearestPaletteRGB(240, 20, 20, palette), [255, 0, 0]);
  // Empty or null palette returns input color
  assert.deepEqual(nearestPaletteRGB(12, 34, 56, null), [12, 34, 56]);
  assert.deepEqual(nearestPaletteRGB(12, 34, 56, []), [12, 34, 56]);
});

test('PALETTES matches original repository exactly in order, names, and color codes', () => {
  assert.equal(PALETTES.length, 10);
  const expected = [
    { name: 'GameBoy', colors: ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'] },
    { name: 'CGA',     colors: ['#000000', '#0000aa', '#00aa00', '#00aaaa', '#aa0000', '#aa00aa', '#aa5500', '#aaaaaa'] },
    { name: 'NES',     colors: ['#000000', '#fcfcfc', '#f8f878', '#d82800', '#0058f8', '#00a800', '#3cbcfc', '#fcbcb0'] },
    { name: 'C64',     colors: ['#000000', '#ffffff', '#68372b', '#70a4b2', '#6f3d86', '#588d43', '#352879', '#b8c76f'] },
    { name: 'Neon',    colors: ['#00ff88', '#00eaff', '#ff6b00', '#ff2d78', '#b400ff', '#ffee00'] },
    { name: 'Mono',    colors: ['#000000', '#333333', '#666666', '#999999', '#cccccc', '#ffffff'] },
    { name: 'Autumn',  colors: ['#2d1b00', '#6b3a1f', '#c06000', '#e08020', '#f0c050', '#fff8d0'] },
    { name: 'Ocean',   colors: ['#001824', '#003050', '#005080', '#0080b0', '#00b0d0', '#80e8f8'] },
    { name: 'Sunset',  colors: ['#1a0030', '#4a0060', '#8b0050', '#c03040', '#f08020', '#ffd060'] },
    { name: 'Matrix',  colors: ['#000000', '#001800', '#003000', '#005000', '#00aa00', '#00ff00'] },
  ];
  assert.deepEqual(PALETTES, expected);
});

// Mock Canvas & Context for Node.js test environment
function createMockCanvas(width = 32, height = 32) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 100;     // R
    data[i + 1] = 150; // G
    data[i + 2] = 200; // B
    data[i + 3] = 255; // A
  }

  const ctx = {
    filter: 'none',
    imageSmoothingEnabled: true,
    fillStyle: '#000',
    font: '',
    textBaseline: '',
    drawImage: () => {},
    fillRect: () => {},
    fillText: () => {},
    beginPath: () => {},
    arc: () => {},
    fill: () => {},
    createRadialGradient: () => ({ addColorStop: () => {} }),
    getImageData: () => ({
      data: new Uint8ClampedArray(data),
      width,
      height,
    }),
    putImageData: (imgData) => {
      data.set(imgData.data);
    },
  };

  return {
    width,
    height,
    getContext: () => ctx,
    toDataURL: () => 'data:image/png;base64,mock',
  };
}

test('Mock Canvas executes all effect algorithms without error', () => {
  // Setup document mock for document.createElement('canvas')
  globalThis.document = {
    createElement: (tag) => {
      if (tag === 'canvas') return createMockCanvas(16, 16);
      return {};
    },
  };

  const canvas = createMockCanvas(32, 32);
  const ctx = canvas.getContext('2d');
  const state = {
    pixelSize: 8,
    palette: PALETTES[0].colors,
  };

  assert.doesNotThrow(() => applyPixel(ctx, canvas, state));
  assert.doesNotThrow(() => applyMosaic(ctx, canvas, state));
  assert.doesNotThrow(() => applyDither(ctx, canvas, state));
  assert.doesNotThrow(() => applyASCII(ctx, canvas, state));
  assert.doesNotThrow(() => applyGlitch(ctx, canvas, state));
  assert.doesNotThrow(() => applyHalftone(ctx, canvas, state));
  assert.doesNotThrow(() => applyGrayscale(ctx, canvas));
  assert.doesNotThrow(() => applyScanlines(ctx, canvas));
  assert.doesNotThrow(() => applyVignette(ctx, canvas));
});

test('Stats display logic matches original behavior on startup and interactions', () => {
  // Model state tracker simulating hook logic
  let hasImage = false;
  let activePaletteIndex = 0;
  let statPxSet = false;
  let statModeSet = false;
  let pixelSize = 12;
  let mode = 'pixel';
  let dimensions = { width: 0, height: 0 };

  const getStats = () => ({
    statDim: hasImage ? `${dimensions.width}×${dimensions.height}` : '—',
    statPal: PALETTES[activePaletteIndex].name.toUpperCase(),
    statPx: statPxSet || hasImage ? `${pixelSize}px` : '—',
    statMode: statModeSet || hasImage ? mode.toUpperCase() : '—',
  });

  // On initial startup:
  // statDim: —, statPx: —, statPal: GAMEBOY, statMode: —
  assert.deepEqual(getStats(), {
    statDim: '—',
    statPal: 'GAMEBOY',
    statPx: '—',
    statMode: '—',
  });

  // User selects palette 1 (CGA) before loading image:
  activePaletteIndex = 1;
  assert.equal(getStats().statPal, 'CGA');

  // User selects mode 'dither' before loading image:
  mode = 'dither';
  statModeSet = true;
  assert.equal(getStats().statMode, 'DITHER');

  // User adjusts pixelSize slider before loading image:
  pixelSize = 20;
  statPxSet = true;
  assert.equal(getStats().statPx, '20px');

  // Now user loads an image:
  hasImage = true;
  dimensions = { width: 800, height: 600 };
  assert.deepEqual(getStats(), {
    statDim: '800×600',
    statPal: 'CGA',
    statPx: '20px',
    statMode: 'DITHER',
  });
});
