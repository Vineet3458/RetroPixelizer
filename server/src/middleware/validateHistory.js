import { config } from '../config/env.js';

const ALLOWED_MODES = ['pixel', 'dither', 'ascii', 'glitch', 'mosaic', 'halftone'];
const ALLOWED_FORMATS = ['png', 'jpeg', 'jpg', 'webp'];
const DATA_URL_REGEX = /^data:image\/(png|jpeg|jpg|webp|gif|bmp);base64,[A-Za-z0-9+/=]+$/;

export function validateHistory(req, res, next) {
  const {
    mode,
    pixelSize,
    colorDepth,
    contrast,
    brightness,
    saturation,
    format,
    thumbnail,
    gray,
    scan,
    vig,
  } = req.body;

  if (mode !== undefined && !ALLOWED_MODES.includes(mode)) {
    const err = new Error(`Invalid effect mode: ${mode}`);
    err.statusCode = 400;
    err.userFacingMessage = `Invalid effect mode. Allowed modes: ${ALLOWED_MODES.join(', ')}`;
    return next(err);
  }

  if (pixelSize !== undefined) {
    const num = Number(pixelSize);
    if (!Number.isFinite(num) || num < 2 || num > 40) {
      const err = new Error('Pixel size must be a number between 2 and 40');
      err.statusCode = 400;
      err.userFacingMessage = 'Pixel size must be between 2 and 40.';
      return next(err);
    }
  }

  if (colorDepth !== undefined) {
    const num = Number(colorDepth);
    if (!Number.isFinite(num) || num < 2 || num > 32) {
      const err = new Error('Color depth must be a number between 2 and 32');
      err.statusCode = 400;
      err.userFacingMessage = 'Color depth must be between 2 and 32.';
      return next(err);
    }
  }

  if (contrast !== undefined) {
    const num = Number(contrast);
    if (!Number.isFinite(num) || num < 0 || num > 200) {
      const err = new Error('Contrast must be between 0 and 200');
      err.statusCode = 400;
      err.userFacingMessage = 'Contrast must be between 0 and 200.';
      return next(err);
    }
  }

  if (brightness !== undefined) {
    const num = Number(brightness);
    if (!Number.isFinite(num) || num < 0 || num > 200) {
      const err = new Error('Brightness must be between 0 and 200');
      err.statusCode = 400;
      err.userFacingMessage = 'Brightness must be between 0 and 200.';
      return next(err);
    }
  }

  if (saturation !== undefined) {
    const num = Number(saturation);
    if (!Number.isFinite(num) || num < 0 || num > 300) {
      const err = new Error('Saturation must be between 0 and 300');
      err.statusCode = 400;
      err.userFacingMessage = 'Saturation must be between 0 and 300.';
      return next(err);
    }
  }

  if (format !== undefined && !ALLOWED_FORMATS.includes(format.toLowerCase())) {
    const err = new Error(`Invalid format: ${format}`);
    err.statusCode = 400;
    err.userFacingMessage = `Invalid format. Allowed formats: ${ALLOWED_FORMATS.join(', ')}`;
    return next(err);
  }

  if (gray !== undefined && typeof gray !== 'boolean') {
    const err = new Error('Field gray must be a boolean');
    err.statusCode = 400;
    err.userFacingMessage = 'Invalid parameter type.';
    return next(err);
  }

  if (scan !== undefined && typeof scan !== 'boolean') {
    const err = new Error('Field scan must be a boolean');
    err.statusCode = 400;
    err.userFacingMessage = 'Invalid parameter type.';
    return next(err);
  }

  if (vig !== undefined && typeof vig !== 'boolean') {
    const err = new Error('Field vig must be a boolean');
    err.statusCode = 400;
    err.userFacingMessage = 'Invalid parameter type.';
    return next(err);
  }

  if (thumbnail !== undefined && thumbnail !== null) {
    if (typeof thumbnail !== 'string' || !DATA_URL_REGEX.test(thumbnail)) {
      const err = new Error('Thumbnail must be a valid image Data URL');
      err.statusCode = 400;
      err.userFacingMessage = 'Thumbnail must be a valid image Data URL.';
      return next(err);
    }

    const maxBytes = config.maxFileSizeMb * 1024 * 1024;
    if (thumbnail.length > maxBytes) {
      const err = new Error(`Thumbnail exceeds maximum allowed size of ${config.maxFileSizeMb}MB`);
      err.statusCode = 413;
      err.userFacingMessage = `Thumbnail exceeds maximum allowed size of ${config.maxFileSizeMb}MB.`;
      return next(err);
    }
  }

  next();
}
