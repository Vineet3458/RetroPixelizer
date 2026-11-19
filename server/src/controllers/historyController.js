import { fetchHistory, recordHistory, deleteHistory } from '../services/historyService.js';

export async function getHistory(req, res, next) {
  try {
    const limit = parseInt(req.query.limit || '10', 10);
    const history = await fetchHistory(limit);
    res.json({ success: true, count: history.length, data: history });
  } catch (error) {
    next(error);
  }
}

export async function createHistory(req, res, next) {
  try {
    const item = await recordHistory(req.body);
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
}

export async function clearHistory(req, res, next) {
  try {
    await deleteHistory();
    res.json({ success: true, message: 'History cleared successfully' });
  } catch (error) {
    next(error);
  }
}
