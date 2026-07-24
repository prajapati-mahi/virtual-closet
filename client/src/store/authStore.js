import { create } from "zustand";

const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem("vc_user")) || null,
  token: localStorage.getItem("vc_token") || null,

  login: (userData) => {
    localStorage.setItem("vc_user", JSON.stringify(userData));
    localStorage.setItem("vc_token", userData.token);
    set({ user: userData, token: userData.token });
  },

  logout: () => {
    localStorage.removeItem("vc_user");
    localStorage.removeItem("vc_token");
    set({ user: null, token: null });
  },
}));

export default useAuthStore;