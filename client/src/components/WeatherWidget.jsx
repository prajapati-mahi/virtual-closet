import { useEffect, useState } from "react";
import { Cloud, Sun, CloudRain, Wind, Umbrella, Sparkles, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import useWeatherStore from "../store/weatherStore";

function WeatherWidget() {
  const { weather, loading, fetchWeather, setCity } = useWeatherStore();
  const [isOpen, setIsOpen] = useState(false);
  const [cityInput, setCityInput] = useState("");

  useEffect(() => {
    fetchWeather();
  }, [fetchWeather]);

  if (loading && !weather) {
    return (
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neutral-900/60 border border-neutral-800 text-[11px] text-neutral-400">
        <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
        <span>Weather...</span>
      </div>
    );
  }

  if (!weather) return null;

  const handleCitySearch = (e) => {
    e.preventDefault();
    if (cityInput.trim()) {
      setCity(cityInput.trim());
      setCityInput("");
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-neutral-900/80 border border-neutral-800 hover:border-amber-500/40 text-xs text-neutral-300 hover:text-neutral-100 transition-all cursor-pointer"
        title="Click for Dressing & Weather Advisory"
      >
        {weather.isRaining ? (
          <CloudRain className="w-3.5 h-3.5 text-blue-400 animate-bounce" />
        ) : weather.temp > 25 ? (
          <Sun className="w-3.5 h-3.5 text-amber-400" />
        ) : (
          <Cloud className="w-3.5 h-3.5 text-neutral-400" />
        )}
        <span className="font-semibold">{weather.temp}°C</span>
        <span className="hidden sm:inline text-neutral-500 font-normal truncate max-w-[80px]">
          {weather.city?.split(",")[0]}
        </span>
        <ChevronDown className="w-3 h-3 text-neutral-500" />
      </button>

      {/* Popover Weather Advisory Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-80 sm:w-96 p-4 rounded-2xl bg-neutral-900/95 backdrop-blur-2xl border border-neutral-700/60 shadow-2xl shadow-black/80 z-50 text-neutral-200 text-xs space-y-3"
          >
            {/* Header / City Search */}
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <div>
                <h4 className="font-semibold text-sm text-neutral-100">{weather.city}</h4>
                <p className="text-neutral-400 text-[11px]">{weather.condition} · UV {weather.uvIndex || 4}</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-luxury font-bold text-amber-300">{weather.temp}°C</span>
              </div>
            </div>

            <form onSubmit={handleCitySearch} className="flex gap-2">
              <input
                type="text"
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                placeholder="Change city (e.g. Paris, Tokyo, Mumbai)..."
                className="flex-1 px-3 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-amber-500/50"
              />
              <button type="submit" className="btn-gold text-[10px] px-3 py-1.5 rounded-lg">
                Update
              </button>
            </form>

            {/* Smart Dressing Recommendations */}
            <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-950/40 via-neutral-950 to-neutral-950 border border-emerald-500/20 space-y-2">
              <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-[11px] uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Styling Advisory</span>
              </div>
              <p className="text-neutral-300 leading-relaxed">
                <span className="text-neutral-400 font-medium">Layering:</span> {weather.dressing?.layerAdvice}
              </p>
              <p className="text-neutral-300 leading-relaxed">
                <span className="text-neutral-400 font-medium">Best Fabrics:</span> {weather.dressing?.fabricAdvice}
              </p>
              <p className="text-neutral-300 leading-relaxed">
                <span className="text-neutral-400 font-medium">Footwear:</span> {weather.dressing?.shoeAdvice}
              </p>
              <div className="flex items-center gap-1.5 pt-1 text-[11px] text-amber-300/90">
                <Umbrella className="w-3 h-3 text-amber-400" />
                <span>{weather.dressing?.umbrellaSuggestion}</span>
              </div>
            </div>

            {/* Tomorrow Forecast Preview */}
            {weather.tomorrow && (
              <div className="pt-1 flex items-center justify-between text-[11px] text-neutral-400">
                <span>Tomorrow: {weather.tomorrow.condition}</span>
                <span className="font-semibold text-neutral-200">
                  {weather.tomorrow.minTemp}°C - {weather.tomorrow.maxTemp}°C
                </span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default WeatherWidget;