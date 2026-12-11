import axios from 'axios';

/**
 * Shared Axios instance for all API calls.
 * withCredentials: true ensures the browser sends and receives httpOnly JWT cookies.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});

export default api;
