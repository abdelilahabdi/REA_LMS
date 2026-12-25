import axios from "axios";

const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 30000,
});

httpClient.interceptors.request.use(config => {
  if (config.authToken) config.headers.set("Authorization", "Bearer " + config.authToken);
  return config;
});

httpClient.interceptors.response.use(
  response => response,
  async error => {
    if (axios.isCancel(error)) throw error;
    if (!error.response) {
      throw new TypeError("Connexion au serveur impossible.");
    }

    const { status, data } = error.response;
    const details = data instanceof Blob ? await data.text().then(JSON.parse).catch(() => null) : data;
    const message = details?.errors?.[0]?.message || details?.message || "Requête refusée.";
    throw Object.assign(new Error(message), { status, authenticated: Boolean(error.config?.authToken) });
  },
);

export default httpClient;
