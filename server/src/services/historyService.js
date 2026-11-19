import { History } from '../models/History.js';
import { isDbConnected } from '../config/database.js';

// In-memory fallback if MongoDB is not connected
const memoryHistory = [];

export async function fetchHistory(limit = 20) {
  if (isDbConnected()) {
    return await History.find().sort({ createdAt: -1 }).limit(limit).lean();
  }
  return memoryHistory.slice(-limit).reverse();
}

export async function recordHistory(data) {
  if (isDbConnected()) {
    const item = new History(data);
    return await item.save();
  }

  const inMemItem = {
    _id: String(Date.now()),
    fileName: data.fileName || 'image',
    mode: data.mode || 'pixel',
    pixelSize: Number(data.pixelSize ?? 12),
    colorDepth: Number(data.colorDepth ?? 8),
    contrast: Number(data.contrast ?? 100),
    brightness: Number(data.brightness ?? 100),
    saturation: Number(data.saturation ?? 100),
    palette: data.palette || 'GameBoy',
    gray: Boolean(data.gray),
    scan: Boolean(data.scan),
    vig: Boolean(data.vig),
    format: data.format || 'png',
    thumbnail: data.thumbnail || null,
    createdAt: new Date(),
  };
  memoryHistory.push(inMemItem);
  if (memoryHistory.length > 50) memoryHistory.shift();
  return inMemItem;
}

export async function deleteHistory() {
  if (isDbConnected()) {
    await History.deleteMany({});
  }
  memoryHistory.length = 0;
  return true;
}
