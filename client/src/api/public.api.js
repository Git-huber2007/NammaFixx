import api from './axios';

export const getPublicScorecardApi = () => api.get('/public/scorecard');
export const getPublicStatsApi = () => api.get('/public/stats');
