import { useEffect } from "react";
import useWeatherStore from "../store/weatherStore";

function WeatherWidget() {
  const { weather, loading, error, fetchWeather } = useWeatherStore();

  useEffect(() => {
    fetchWeather();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <span className="text-xs text-neutral-500">Loading weather...</span>;
  if (error) return null; // fail silently in the nav — not critical UI
  if (!weather) return null;

  return (
    <span className="text-xs text-neutral-400 flex items-center gap-1">
      {weather.temperatureC}°C · {weather.condition}
      {weather.isRaining && <span className="text-blue-400">☔</span>}
    </span>
  );
}

export default WeatherWidget;