import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { tokenStorage } from "@/lib/storage";
import type { TokenPair } from "@/types/api";

const baseURL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api/v1";

export const api = axios.create({ baseURL, timeout: 15_000 });

api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccess();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

type RetryConfig = InternalAxiosRequestConfig & { _retried?: boolean };
let refreshRequest: Promise<TokenPair> | null = null;

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as RetryConfig | undefined;
    const refreshToken = tokenStorage.getRefresh();
    const isAuthRequest = request?.url?.startsWith("/auth/");

    if (error.response?.status !== 401 || !request || request._retried || !refreshToken || isAuthRequest) {
      return Promise.reject(error);
    }

    request._retried = true;
    try {
      refreshRequest ??= axios
        .post<TokenPair>(`${baseURL}/auth/refresh`, { refresh_token: refreshToken })
        .then(({ data }) => data)
        .finally(() => { refreshRequest = null; });

      const tokens = await refreshRequest;
      tokenStorage.save(tokens);
      request.headers.Authorization = `Bearer ${tokens.access_token}`;
      return api(request);
    } catch (refreshError) {
      tokenStorage.clear();
      window.dispatchEvent(new Event("auth:expired"));
      return Promise.reject(refreshError);
    }
  },
);
