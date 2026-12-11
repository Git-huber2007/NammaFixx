import api from './axios';

export const getWardsApi = () => api.get('/admin/wards');
export const createWardApi = (payload) => api.post('/admin/wards', payload);
export const updateWardApi = (id, payload) => api.patch(`/admin/wards/${id}`, payload);

export const getOfficersApi = () => api.get('/admin/officers');
export const createOfficerApi = (payload) => api.post('/admin/officers', payload);

export const updateUserStatusApi = (id, isActive) =>
  api.patch(`/admin/users/${id}/status`, { isActive });

export const runEscalationCheckApi = () => api.post('/admin/run-escalation');
export const getAdminAnalyticsApi = () => api.get('/admin/analytics');
