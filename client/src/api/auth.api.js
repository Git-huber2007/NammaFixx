import api from './axios';

export const registerApi = (payload) => api.post('/auth/register', payload);
export const loginApi = (payload) => api.post('/auth/login', payload);
export const logoutApi = () => api.post('/auth/logout');
export const getMeApi = () => api.get('/auth/me');
export const changePasswordApi = (payload) => api.patch('/auth/change-password', payload);
