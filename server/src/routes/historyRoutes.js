import express from 'express';
import { getHistory, createHistory, clearHistory } from '../controllers/historyController.js';

const router = express.Router();

router.get('/', getHistory);
router.post('/', createHistory);
router.delete('/', clearHistory);

export default router;
