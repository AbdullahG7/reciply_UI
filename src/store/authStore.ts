import { create } from "zustand";
// NO persist middleware — nothing stored in localStorage
import { clearTokens, setTokens, setApiKey, clearApiKey } from "@/lib/api";
import api from "@/lib/api";

interface User {
  id: string;
  username: string;
  email: string;
  dietary_preferences: string[];
  created_at: string;
  otp_enabled: boolean;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ requires_2fa: boolean; temp_token?: string }>;
  verify2fa: (temp_token: string, code: string) => Promise<void>;
  register: (username: string, email: string, password: string, dietary_preferences: string[]) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  ensureApiKey: () => Promise<string>;
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  isAuthenticated: false,

  login: async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });

    if (data.requires_2fa) {
      return { requires_2fa: true, temp_token: data.temp_token };
    }

    setTokens(data.access_token, data.refresh_token);
    set({ isAuthenticated: true });
    await get().fetchMe();
    await get().ensureApiKey();
    return { requires_2fa: false };
  },

  verify2fa: async (temp_token, code) => {
    const { data } = await api.post("/auth/2fa/validate", { temp_token, code });
    setTokens(data.access_token, data.refresh_token);
    set({ isAuthenticated: true });
    await get().fetchMe();
    await get().ensureApiKey();
  },

  register: async (username, email, password, dietary_preferences) => {
    const { data } = await api.post("/auth/register", {
      username, email, password, dietary_preferences,
    });
    setTokens(data.access_token, data.refresh_token);
    set({ user: data.user, isAuthenticated: true });
    await get().ensureApiKey();
  },

  logout: async () => {
    try { await api.post("/auth/logout"); } catch {}
    clearTokens();
    clearApiKey();
    set({ user: null, isAuthenticated: false });
  },

  fetchMe: async () => {
    try {
      const { data } = await api.get("/auth/me");
      set({ user: data, isAuthenticated: true });
    } catch {
      clearTokens();
      set({ user: null, isAuthenticated: false });
    }
  },

  ensureApiKey: async () => {
    // API key lives in memory only — re-fetch if not present
    const { default: api, getApiKey, setApiKey } = await import("@/lib/api");
    const existing = getApiKey();
    if (existing) return existing;
    const { data } = await api.post("/auth/api-keys?name=web-client");
    setApiKey(data.key);
    return data.key;
  },
}));