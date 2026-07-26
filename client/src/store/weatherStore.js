import { create } from "zustand";
import api from "../api/axios";

const useWeatherStore = create((set) => ({
  weather: null,
  loading: false,
  error: "",

  fetchWeather: async () => {
    set({ loading: true, error: "" });

    if (!navigator.geolocation) {
      set({ loading: false, error: "Location not supported by this browser" });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const { data } = await api.get("/weather", { params: { lat: latitude, lon: longitude } });
          set({ weather: data, loading: false });
        } catch (err) {
          set({ loading: false, error: "Could not fetch weather" });
        }
      },
      () => {
        set({ loading: false, error: "Location permission denied" });
      }
    );
  },
}));

export default useWeatherStore;