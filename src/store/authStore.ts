import { create } from "zustand";
import { persist } from "zustand/middleware";
import { clearTokens, setTokens, setApiKey } from "@/lib/api";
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
  apiKey: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ requires_2fa: boolean; temp_token?: string }>;
  verify2fa: (temp_token: string, code: string) => Promise<void>;
  register: (username: string, email: string, password: string, dietary_preferences: string[]) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  ensureApiKey: () => Promise<string>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      apiKey: null,
      isAuthenticated: false,

      login: async (email, password) => {
        const { data } = await api.post("/auth/login", { email, password });

        // 2FA required — return temp token to caller, don't set auth yet
        if (data.requires_2fa) {
          return { requires_2fa: true, temp_token: data.temp_token };
        }

        // Normal login — set tokens and fetch user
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
        set({ user: null, apiKey: null, isAuthenticated: false });
      },

      fetchMe: async () => {
        try {
          const { data } = await api.get("/auth/me");
          set({ user: data, isAuthenticated: true });
        } catch {
          set({ user: null, isAuthenticated: false });
        }
      },

      ensureApiKey: async () => {
        const { apiKey } = get();
        if (apiKey) return apiKey;
        const { data } = await api.post("/auth/api-keys?name=web-client");
        setApiKey(data.key);
        set({ apiKey: data.key });
        return data.key;
      },
    }),
    {
      name: "auth-store",
      partialize: (state: AuthState) => ({
        user: state.user,
        apiKey: state.apiKey,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);