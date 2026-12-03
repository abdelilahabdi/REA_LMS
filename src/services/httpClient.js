import axios from "axios";

const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
  timeout: 15000,
});

httpClient.interceptors.request.use(function (config) {
  if (config.authToken) {
    config.headers.Authorization = "Bearer " + config.authToken;
  }

  return config;
});

export default httpClient;