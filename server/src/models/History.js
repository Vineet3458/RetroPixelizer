import mongoose from 'mongoose';

const historySchema = new mongoose.Schema(
  {
    fileName: {
      type: String,
      default: 'image',
    },
    mode: {
      type: String,
      required: true,
      enum: ['pixel', 'dither', 'ascii', 'glitch', 'mosaic', 'halftone'],
      default: 'pixel',
    },
    pixelSize: {
      type: Number,
      default: 12,
    },
    colorDepth: {
      type: Number,
      default: 8,
    },
    contrast: {
      type: Number,
      default: 100,
    },
    brightness: {
      type: Number,
      default: 100,
    },
    saturation: {
      type: Number,
      default: 100,
    },
    palette: {
      type: String,
      default: 'GameBoy',
    },
    gray: {
      type: Boolean,
      default: false,
    },
    scan: {
      type: Boolean,
      default: false,
    },
    vig: {
      type: Boolean,
      default: false,
    },
    format: {
      type: String,
      default: 'png',
    },
    thumbnail: {
      type: String, // Data URL for display
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export const History = mongoose.model('History', historySchema);
