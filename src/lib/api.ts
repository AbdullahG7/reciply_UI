import axios from "axios";
import Cookies from "js-cookie";

// ── Cookie config ─────────────────────────────────────────────────────
// secure: only sent over HTTPS
// sameSite: "strict" prevents CSRF attacks
// No httpOnly here (js-cookie can't set httpOnly — that requires server-set cookies)
// but secure + sameSite strict is the best we can do from the frontend
const COOKIE_OPTIONS = {
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
};

// ── In-memory store for API key (never persisted to storage) ──────────
let _apiKeyMemory: string | null = null;

export const setApiKey = (key: string) => { _apiKeyMemory = key; };
export const getApiKey = () => _apiKeyMemory;
export const clearApiKey = () => { _apiKeyMemory = null; };

// ── Token management ──────────────────────────────────────────────────
export const setTokens = (access: string, refresh: string) => {
  Cookies.set("access_token", access, { ...COOKIE_OPTIONS, expires: 1 });
  Cookies.set("refresh_token", refresh, { ...COOKIE_OPTIONS, expires: 7 });
};

export const clearTokens = () => {
  Cookies.remove("access_token");
  Cookies.remove("refresh_token");
  clearApiKey();
};

// ── Axios instance ────────────────────────────────────────────────────
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: false, // we manage tokens manually
});

// Attach access token to every request
api.interceptors.request.use((config) => {
  const token = Cookies.get("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;

  // Attach API key from memory if present
  if (_apiKeyMemory) config.headers["X-API-Key"] = _apiKeyMemory;

  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = Cookies.get("refresh_token");
      if (refreshToken) {
        try {
          const { data } = await axios.post(
            `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
            { refresh_token: refreshToken }
          );
          setTokens(data.access_token, data.refresh_token);
          original.headers.Authorization = `Bearer ${data.access_token}`;
          return api(original);
        } catch {
          clearTokens();
          window.location.href = "/login";
        }
      } else {
        clearTokens();
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;