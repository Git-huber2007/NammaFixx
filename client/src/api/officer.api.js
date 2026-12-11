import api from './axios';

export const getOfficerStatsApi = () => api.get('/officer/stats');
