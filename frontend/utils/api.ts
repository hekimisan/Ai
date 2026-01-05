import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;

// Student API
export const studentAPI = {
  getAll: () => api.get('/students'),
  getById: (id: string) => api.get(`/students/${id}`),
  create: (data: any) => api.post('/students', data),
  update: (id: string, data: any) => api.put(`/students/${id}`, data),
  delete: (id: string) => api.delete(`/students/${id}`),
};

// Ezber Program API
export const ezberProgramAPI = {
  getAll: () => api.get('/ezber-programs'),
  create: (data: any) => api.post('/ezber-programs', data),
  delete: (id: string) => api.delete(`/ezber-programs/${id}`),
};

// Ezber Record API
export const ezberRecordAPI = {
  getByStudent: (studentId: string) => api.get(`/ezber-records/student/${studentId}`),
  create: (data: any) => api.post('/ezber-records', data),
  update: (id: string, data: any) => api.put(`/ezber-records/${id}`, data),
  delete: (id: string) => api.delete(`/ezber-records/${id}`),
};

// Quran Reading API
export const quranReadingAPI = {
  getByStudent: (studentId: string) => api.get(`/quran-readings/student/${studentId}`),
  create: (data: any) => api.post('/quran-readings', data),
  delete: (id: string) => api.delete(`/quran-readings/${id}`),
};

// Homework API
export const homeworkAPI = {
  getByStudent: (studentId: string) => api.get(`/homework/student/${studentId}`),
  create: (data: any) => api.post('/homework', data),
  update: (id: string, data: any) => api.put(`/homework/${id}`, data),
  delete: (id: string) => api.delete(`/homework/${id}`),
};

// Risale Reading API
export const risaleReadingAPI = {
  getByStudent: (studentId: string) => api.get(`/risale-readings/student/${studentId}`),
  create: (data: any) => api.post('/risale-readings', data),
  delete: (id: string) => api.delete(`/risale-readings/${id}`),
};

// Attendance API
export const attendanceAPI = {
  getByStudent: (studentId: string) => api.get(`/attendance/student/${studentId}`),
  getByDate: (date: string) => api.get(`/attendance/date/${date}`),
  create: (data: any) => api.post('/attendance', data),
  delete: (id: string) => api.delete(`/attendance/${id}`),
};

// Statistics API
export const statisticsAPI = {
  getOverview: () => api.get('/statistics/overview'),
  getStudent: (studentId: string) => api.get(`/statistics/student/${studentId}`),
};
