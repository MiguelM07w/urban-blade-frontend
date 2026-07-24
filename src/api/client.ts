import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';
import { API_URL } from '@/lib/env';
import { ApiError, type ApiResponse } from '@/types';
import type { AuthResult } from '@/types';
import { authState } from '@/stores/auth.store';

// Main instance — has auth + refresh + error-normalization interceptors.
const client = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: { Accept: 'application/json' },
});

// Bare instance ONLY for the refresh call, so it never triggers the 401 interceptor.
const refreshClient = axios.create({ baseURL: API_URL, timeout: 20000 });

// --- Request: attach the bearer token ---
client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = authState.getAccessToken();
  if (token) {
    config.headers = config.headers ?? new AxiosHeaders();
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

// --- Single-flight token refresh ---
let refreshPromise: Promise<string> | null = null;

function refreshTokens(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = doRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

async function doRefresh(): Promise<string> {
  const refreshToken = authState.getRefreshToken();
  if (!refreshToken) throw new Error('No refresh token available');
  const res = await refreshClient.post<ApiResponse<AuthResult>>('/auth/refresh', {
    refreshToken,
  });
  const data = res.data.data;
  await authState.setTokens({
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
  });
  return data.accessToken;
}

function toApiError(error: AxiosError<ApiResponse<unknown>>): ApiError {
  const backendMessage = error.response?.data?.message;
  const message =
    backendMessage ||
    (error.code === 'ECONNABORTED'
      ? 'La solicitud tardó demasiado. Revisa tu conexión.'
      : error.message) ||
    'Ocurrió un error inesperado.';
  return new ApiError(message, error.response?.status ?? 0, error.response?.data);
}

// --- Response: normalize errors + refresh-once-and-retry on 401 ---
client.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiResponse<unknown>>) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const status = error.response?.status;
    const isRefreshCall = original?.url?.includes('/auth/refresh');

    if (status === 401 && original && !original._retry && !isRefreshCall) {
      original._retry = true;
      try {
        const newAccess = await refreshTokens();
        original.headers = original.headers ?? new AxiosHeaders();
        original.headers.set('Authorization', `Bearer ${newAccess}`);
        return client(original);
      } catch {
        // Refresh failed → hard logout.
        await authState.clear();
        return Promise.reject(
          new ApiError('Tu sesión expiró. Inicia sesión de nuevo.', 401, error.response?.data),
        );
      }
    }

    return Promise.reject(toApiError(error));
  },
);

// --- Typed helpers that unwrap ApiResponse<T> -> T ---
export const http = {
  get: <T>(url: string, config?: AxiosRequestConfig) =>
    client.get<ApiResponse<T>>(url, config).then((r) => r.data.data),
  post: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    client.post<ApiResponse<T>>(url, body, config).then((r) => r.data.data),
  patch: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    client.patch<ApiResponse<T>>(url, body, config).then((r) => r.data.data),
  put: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
    client.put<ApiResponse<T>>(url, body, config).then((r) => r.data.data),
  delete: <T>(url: string, config?: AxiosRequestConfig) =>
    client.delete<ApiResponse<T>>(url, config).then((r) => r.data.data),
};

export { client };
