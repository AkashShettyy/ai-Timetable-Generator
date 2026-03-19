import axios from 'axios'

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach CSRF token to mutating requests
api.interceptors.request.use((config) => {
  if (['post', 'put', 'patch', 'delete'].includes(config.method)) {
    const csrfToken = document.cookie
      .split('; ')
      .find((row) => row.startsWith('csrftoken='))
      ?.split('=')[1]
    if (csrfToken) config.headers['X-CSRFToken'] = csrfToken
  }
  return config
})

// API endpoints
export const timetableAPI = {
  generate: (data) => api.post('/generate-timetable/', data),
  list: () => api.get('/timetables/'),
  get: (id) => api.get(`/timetables/${id}/`),
  activate: (id) => api.post(`/timetables/${id}/activate/`),
  checkConflicts: (timetableId) => api.post('/conflicts/check/', { timetable_id: timetableId }),
  getAnalytics: (timetableId) => api.get(`/analytics/?timetable_id=${timetableId}`),
  exportPDF: (id) => api.get(`/export/pdf/${id}/`, { responseType: 'blob' }),
  exportExcel: (id) => api.get(`/export/excel/${id}/`, { responseType: 'blob' }),
}

export const courseAPI = {
  list: () => api.get('/courses/'),
  create: (data) => api.post('/courses/', data),
  update: (id, data) => api.put(`/courses/${id}/`, data),
  delete: (id) => api.delete(`/courses/${id}/`),
}

export const facultyAPI = {
  list: () => api.get('/faculty/'),
  create: (data) => api.post('/faculty/', data),
  update: (id, data) => api.put(`/faculty/${id}/`, data),
  delete: (id) => api.delete(`/faculty/${id}/`),
}

export const roomAPI = {
  list: () => api.get('/rooms/'),
  create: (data) => api.post('/rooms/', data),
  update: (id, data) => api.put(`/rooms/${id}/`, data),
  delete: (id) => api.delete(`/rooms/${id}/`),
}

export const studentAPI = {
  list: () => api.get('/students/'),
  create: (data) => api.post('/students/', data),
  update: (id, data) => api.put(`/students/${id}/`, data),
  delete: (id) => api.delete(`/students/${id}/`),
}