import axios from "axios";

const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export const apiPublica = axios.create({
  baseURL,
});

export const apiPrivada = axios.create({
  baseURL,
});

apiPrivada.interceptors.request.use(async (config) => {
  const { auth } = await import("./firebase");
  const user = auth.currentUser;

  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const api = apiPrivada;