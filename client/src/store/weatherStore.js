import { create } from "zustand";
import api from "../api/axios";

const useWeatherStore = create((set, get) => ({
  weather: null,
  loading: false,
  error: "",
  city: "New York",

  setCity: (city) => {
    set({ city });
    get().fetchWeather(city);
  },

  fetchWeather: async (overrideCity = null) => {
    set({ loading: true, error: "" });

    const targetCity = overrideCity || get().city || "New York";

    if (!overrideCity && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const { data } = await api.get("/weather", {
              params: { lat: latitude, lon: longitude },
            });
            set({ weather: data, loading: false });
          } catch (err) {
            // Fallback to city search
            get().fetchByCity(targetCity);
          }
        },
        () => {
          // Geolocation denied, fallback to default city
          get().fetchByCity(targetCity);
        },
        { timeout: 5000 }
      );
    } else {
      get().fetchByCity(targetCity);
    }
  },

  fetchByCity: async (city) => {
    try {
      const { data } = await api.get("/weather", { params: { city } });
      set({ weather: data, loading: false });
    } catch (err) {
      set({
        loading: false,
        error: "Weather offline",
        weather: {
          city: city || "New York",
          temp: 24,
          condition: "Pleasant",
          isRaining: false,
          rainChance: 10,
          uvIndex: 5,
          dressing: {
            layerAdvice: "Single breathable layer",
            fabricAdvice: "Cotton, Linen",
            shoeAdvice: "Comfortable sneakers or open loafers",
            umbrellaSuggestion: "No umbrella needed today.",
          },
        },
      });
    }
  },
}));

export default useWeatherStore;