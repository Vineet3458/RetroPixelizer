import express from 'express';
import { getPresets, createPreset } from '../controllers/presetController.js';

const router = express.Router();

router.get('/', getPresets);
router.post('/', createPreset);

export default router;
