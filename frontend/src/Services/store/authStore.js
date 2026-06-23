import { create } from "zustand";
import { loginUser, registerUser, getMe } from "../api";

const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem("token") || null,
  loading: false,
  error: null,

  register: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await registerUser(data);
      localStorage.setItem("token", res.data.token);
      set({ user: res.data, token: res.data.token, loading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || "Registration failed", loading: false });
    }
  },

  login: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await loginUser(data);
      localStorage.setItem("token", res.data.token);
      set({ user: res.data, token: res.data.token, loading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || "Login failed", loading: false });
    }
  },

  fetchUser: async () => {
    try {
      const res = await getMe();
      set({ user: res.data });
    } catch {
      set({ user: null, token: null });
      localStorage.removeItem("token");
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    set({ user: null, token: null });
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;