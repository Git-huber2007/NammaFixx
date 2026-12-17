import api from './axios';

export const getPublicScorecardApi = () => api.get('/public/scorecard');
export const getPublicStatsApi = () => api.get('/public/stats');
export const trackPublicTicketApi = (ticketId) =>
  api.get(`/public/track/${encodeURIComponent(ticketId)}`);
export const getPublicHeatmapApi = () => api.get('/public/heatmap');
export const askBotApi = (payload) => api.post('/public/bot', payload);
