import axios from 'axios';

// --- UNIVERSAL CONFIGURATION ---
// Relative path works on Localhost, EC2, and Mobile!
const API_URL = 'http://Applicationbalancer-1153151869.ap-south-1.elb.amazonaws.com/api';



const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
