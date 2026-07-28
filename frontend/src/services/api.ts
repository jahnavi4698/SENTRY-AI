import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/v1';
const AI_SERVICE_URL = 'http://localhost:8000/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sentry_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const triggerSimulationPanic = async (state: boolean) => {
  try {
    await axios.post(`${AI_SERVICE_URL}/simulation/panic`, { state });
  } catch (e) {
    console.warn('AI Service simulation endpoint offline', e);
  }
};

export const triggerSimulationBottleneck = async (state: boolean) => {
  try {
    await axios.post(`${AI_SERVICE_URL}/simulation/bottleneck`, { state });
  } catch (e) {
    console.warn('AI Service simulation endpoint offline', e);
  }
};

export const uploadDesktopVideo = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await axios.post(`${AI_SERVICE_URL}/video/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const connectRtspCamera = async (rtspUrl: string, cameraName?: string) => {
  const response = await axios.post(`${AI_SERVICE_URL}/camera/rtsp`, {
    rtsp_url: rtspUrl,
    camera_name: cameraName
  });
  return response.data;
};

export const setStreamMode = async (mode: 'SIMULATION' | 'UPLOADED_VIDEO' | 'RTSP') => {
  const response = await axios.post(`${AI_SERVICE_URL}/stream/mode`, { mode });
  return response.data;
};
