import axios from "axios";

const envBaseUrl = import.meta.env.VITE_API_URL?.trim();
export const normalizedBaseUrl = envBaseUrl
  ? envBaseUrl.replace(/\/+$/, "")
  : "/api";

const api = axios.create({
  baseURL: normalizedBaseUrl,
  timeout: 15000, // 15 second mein response nahi aaya → error
});

// Har request se pehle JWT token auto-add karo
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("helpdesk_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response mein 401 aaya → logout kar do aur login pe bhejo
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("helpdesk_token");
      localStorage.removeItem("helpdesk-auth");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default api;
