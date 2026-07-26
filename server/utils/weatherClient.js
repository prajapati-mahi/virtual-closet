import axios from "axios";

// Maps Open-Meteo's WMO weather codes to a human-readable condition + rain flag.
// Reference: https://open-meteo.com/en/docs (WMO Weather interpretation codes)
function interpretWeatherCode(code) {
  if (code === 0) return { condition: "Clear sky", isRaining: false };
  if (code >= 1 && code <= 3) return { condition: "Partly cloudy", isRaining: false };
  if (code === 45 || code === 48) return { condition: "Foggy", isRaining: false };
  if (code >= 51 && code <= 67) return { condition: "Drizzle/Rain", isRaining: true };
  if (code >= 71 && code <= 77) return { condition: "Snow", isRaining: false };
  if (code >= 80 && code <= 82) return { condition: "Rain showers", isRaining: true };
  if (code >= 85 && code <= 86) return { condition: "Snow showers", isRaining: false };
  if (code >= 95) return { condition: "Thunderstorm", isRaining: true };
  return { condition: "Unknown", isRaining: false };
}

// Buckets temperature into a season-like tag that matches ClosetItem.season values.
// "all" covers the mild middle range rather than guessing spring vs fall from
// temperature alone, which isn't reliably distinguishable.
function guessSeason(tempC) {
  if (tempC < 12) return "winter";
  if (tempC > 26) return "summer";
  return "all";
}

export async function getWeather(lat, lon) {
  const { data } = await axios.get("https://api.open-meteo.com/v1/forecast", {
    params: {
      latitude: lat,
      longitude: lon,
      current: "temperature_2m,precipitation,weather_code",
      timezone: "auto",
    },
  });

  const { temperature_2m, precipitation, weather_code } = data.current;
  const { condition, isRaining } = interpretWeatherCode(weather_code);

  return {
    temperatureC: Math.round(temperature_2m),
    condition,
    isRaining: isRaining || precipitation > 0,
    seasonGuess: guessSeason(temperature_2m),
  };
}