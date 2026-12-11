import api from './axios';

export const createComplaintApi = (formData) =>
  api.post('/complaints', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const getComplaintsApi = (params = {}) => api.get('/complaints', { params });

export const getComplaintByIdApi = (id) => api.get(`/complaints/${id}`);

export const updateComplaintStatusApi = (id, payload) =>
  api.patch(`/complaints/${id}/status`, payload);

export const resolveComplaintApi = (id, formData) =>
  api.post(`/complaints/${id}/resolve`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const assignComplaintApi = (id, officerId) =>
  api.patch(`/complaints/${id}/assign`, { officerId });

export const getCommentsApi = (id) => api.get(`/complaints/${id}/comments`);
export const addCommentApi = (id, text) => api.post(`/complaints/${id}/comments`, { text });

export const closeComplaintApi = (id, rating) => api.post(`/complaints/${id}/close`, { rating });
export const reopenComplaintApi = (id, reason) => api.post(`/complaints/${id}/reopen`, { reason });
export const upvoteComplaintApi = (id) => api.post(`/complaints/${id}/upvote`);
export const getNearbyComplaintsApi = (params) => api.get('/complaints/nearby', { params });
