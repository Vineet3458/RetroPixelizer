import { fetchPresets, addPreset } from '../services/presetService.js';

export async function getPresets(req, res, next) {
  try {
    const presets = await fetchPresets();
    res.json({ success: true, data: presets });
  } catch (error) {
    next(error);
  }
}

export async function createPreset(req, res, next) {
  try {
    const { name, colors } = req.body;
    if (!name || !colors || !Array.isArray(colors) || colors.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Name and an array of at least 2 color hex codes are required.',
      });
    }
    const preset = await addPreset({ name, colors });
    res.status(201).json({ success: true, data: preset });
  } catch (error) {
    next(error);
  }
}
