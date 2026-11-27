import { create } from "zustand";
import api from "../api/axios";

const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem("vc_user")) || null,
  token: localStorage.getItem("vc_token") || null,
  measurements: null,

  login: (userData) => {
    localStorage.setItem("vc_user", JSON.stringify(userData));
    if (userData.token) localStorage.setItem("vc_token", userData.token);
    set({ user: userData, token: userData.token || get().token });
  },

  updateUser: (updatedData) => {
    const currentUser = get().user || {};
    const merged = { ...currentUser, ...updatedData };
    localStorage.setItem("vc_user", JSON.stringify(merged));
    set({ user: merged });
  },

  setMeasurements: (meas) => {
    set({ measurements: meas });
  },

  refreshProfile: async () => {
    try {
      const { data } = await api.get("/auth/me");
      if (data) {
        const token = get().token;
        const fullUser = { ...data, token };
        localStorage.setItem("vc_user", JSON.stringify(fullUser));
        set({ user: fullUser });
      }
    } catch (err) {
      console.warn("Profile refresh failed:", err.message);
    }
  },

  logout: () => {
    localStorage.removeItem("vc_user");
    localStorage.removeItem("vc_token");
    set({ user: null, token: null, measurements: null });
  },
}));

export default useAuthStore;