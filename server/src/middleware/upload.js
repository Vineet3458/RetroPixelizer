import multer from 'multer';
import { config } from '../config/env.js';

const storage = multer.memoryStorage();

const allowedMimeTypes = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/bmp',
  'image/x-ms-bmp',
];

function fileFilter(req, file, cb) {
  if (allowedMimeTypes.includes(file.mimetype) || file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    const error = new Error('Invalid file type. Allowed types: PNG, JPG, WEBP, GIF, BMP.');
    error.statusCode = 400;
    cb(error, false);
  }
}

export const upload = multer({
  storage,
  limits: {
    fileSize: config.maxFileSizeMb * 1024 * 1024,
  },
  fileFilter,
});
