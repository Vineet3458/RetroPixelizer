import express from 'express';
import { getHistory, createHistory, clearHistory } from '../controllers/historyController.js';
import { validateHistory } from '../middleware/validateHistory.js';

const router = express.Router();

router.get('/', getHistory);
router.post('/', validateHistory, createHistory);
router.delete('/', clearHistory);

export default router;
