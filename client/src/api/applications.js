import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
});

export async function listApplications({ status, search, signal }) {
  const { data } = await api.get('/applications', {
    params: { status, search: search.trim() },
    signal,
  });
  return data;
}

export function createApplication(application) {
  return api.post('/applications', application);
}

export function updateApplication(id, changes) {
  return api.put('/applications/' + id, changes);
}

export function deleteApplication(id) {
  return api.delete('/applications/' + id);
}

export function getApiError(error, fallback) {
  const response = error.response?.data;
  return {
    message: response?.message || fallback,
    errors: response?.errors || {},
  };
}
