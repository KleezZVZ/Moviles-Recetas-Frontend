import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

const BASE_IP = "10.109.162.228";
const API_URL = `http://${BASE_IP}:5000/api`;

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para adjuntar automáticamente el token JWT en rutas protegidas
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("userToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; // Procesado por tu auth2.js
    }
    return config;
  },
  (error) => Promise.reject(error),
);

export default api;
