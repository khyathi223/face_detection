/** API service for backend communication */
import axios from 'axios';

// Use environment variable for API URL, fallback to localhost for development
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 300000, // 5 minutes for AI model processing (first run downloads model)
});

// Request interceptor
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.detail || error.message || 'An error occurred';
    return Promise.reject(new Error(message));
  }
);

/** Module 1: Image Resizer APIs */
export const resizeImage = async (file, width, height) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('width', width);
  formData.append('height', height);

  const response = await api.post('/api/resize-image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

/** Module 2: Face Detection APIs */
export const detectFace = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/api/detect-face', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

/** Module 3: Person Registration & Verification APIs */
export const registerPerson = async (name, files) => {
  const formData = new FormData();
  formData.append('name', name);
  files.forEach((file) => {
    formData.append('files', file);
  });

  const response = await api.post('/api/register-person', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const verifyPerson = async (file, threshold = 0.5) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('threshold', threshold);

  const response = await api.post('/api/verify-person', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const getRegisteredPersons = async () => {
  const response = await api.get('/api/registered-persons');
  return response.data;
};

export const deleteRegisteredPerson = async (name) => {
  const response = await api.delete(`/api/registered-persons/${encodeURIComponent(name)}`);
  return response.data;
};

/** Health check */
export const checkHealth = async () => {
  const response = await api.get('/api/health');
  return response.data;
};

/** Get full URL for images served by backend */
export const getImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${API_BASE_URL}${path}`;
};

export default api;
