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


httpClient.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error) {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    if (error.response) {
      const status = error.response.status;
      const result = error.response.data;
      let message = "La demande a échoué.";

      if (result && typeof result.message === "string" && result.message) {
        message = result.message;
      }

      const apiError = new Error(message, { cause: error });
      apiError.status = status;

      return Promise.reject(apiError);
    }

    if (error.request) {
      const networkError = new TypeError(
        "Connexion au serveur impossible.",
        { cause: error }
      );

      return Promise.reject(networkError);
    }

    return Promise.reject(error);
  }
);

export default httpClient;