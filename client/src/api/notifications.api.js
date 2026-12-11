import api from './axios';

export const getNotificationsApi = () => api.get('/notifications');
export const markNotificationReadApi = (id) => api.patch(`/notifications/${id}/read`);
export const markAllNotificationsReadApi = () => api.patch('/notifications/read-all');
