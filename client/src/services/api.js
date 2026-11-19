import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiService = {
  async checkHealth() {
    try {
      const res = await apiClient.get('/health');
      return res.data;
    } catch {
      return { status: 'offline', database: 'disconnected' };
    }
  },

  async getPresets() {
    try {
      const res = await apiClient.get('/presets');
      return res.data.data;
    } catch {
      return null; // Fallback to local palettes
    }
  },

  async getHistory(limit = 10) {
    try {
      const res = await apiClient.get(`/history?limit=${limit}`);
      return res.data.data;
    } catch {
      return [];
    }
  },

  async saveHistoryItem(item) {
    try {
      const res = await apiClient.post('/history', item);
      return res.data.data;
    } catch {
      return null;
    }
  },

  async clearHistory() {
    try {
      const res = await apiClient.delete('/history');
      return res.data;
    } catch {
      return null;
    }
  },
};
