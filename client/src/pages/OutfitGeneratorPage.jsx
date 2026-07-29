import { useState, useEffect } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import useWeatherStore from "../store/weatherStore";

const OCCASIONS = ["", "casual", "formal", "party", "work", "gym", "travel"];
const SEASONS = ["", "spring", "summer", "fall", "winter"];
const MOODS = ["", "confident", "relaxed", "bold", "minimal", "playful"];

function OutfitGeneratorPage() {
  const [occasion, setOccasion] = useState("");
  const [season, setSeason] = useState("");
  const [mood, setMood] = useState("");
  const [outfit, setOutfit] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { weather, fetchWeather } = useWeatherStore();
  const [useWeather, setUseWeather] = useState(false);
  const [caption, setCaption] = useState("");
  const [sharing, setSharing] = useState(false);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    fetchWeather();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    setError("");
    try {
      const effectiveSeason = useWeather && weather ? weather.seasonGuess : season;
      const { data } = await api.post("/outfits/generate", { occasion, season: effectiveSeason, mood });
      setOutfit(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not generate an outfit");
      setOutfit(null);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
  setSharing(true);
  try {
    await api.post("/posts", {
      items: outfit.items.map((i) => ({ name: i.name, imageUrl: i.imageUrl, category: i.category })),
      caption,
      styleNote: outfit.styleNote,
    });
    setShared(true);
    setCaption("");
  } catch (err) {
    alert("Failed to share outfit");
  } finally {
    setSharing(false);
  }
};

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh", color: "var(--color-ink)" }}>
      <Navbar />
      <div className="px-6 py-8 max-w-2xl mx-auto">
        <h1 className="font-display text-3xl mb-1">Outfit Generator</h1>
        <p className="text-sm opacity-60 mb-6">Picks a color-compatible outfit from My Closet.</p>

        <div className="flex flex-wrap gap-3 mb-4">
          <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className="input-field">
            {OCCASIONS.map((o) => <option key={o} value={o}>{o || "Any occasion"}</option>)}
          </select>
          <select value={season} onChange={(e) => setSeason(e.target.value)} className="input-field">
            {SEASONS.map((s) => <option key={s} value={s}>{s || "Any season"}</option>)}
          </select>
          <select value={mood} onChange={(e) => setMood(e.target.value)} className="input-field">
            {MOODS.map((m) => <option key={m} value={m}>{m || "Any mood"}</option>)}
          </select>
        </div>

        {weather && (
          <div className="tag-card p-3 mb-6 text-sm flex items-center justify-between">
            <span>
              Today: {weather.temperatureC}°C, {weather.condition}
              {weather.isRaining && (
                <span className="ml-2" style={{ color: "var(--color-indigo)" }}>
                  ☔ Rain expected — consider a jacket or waterproof layer.
                </span>
              )}
            </span>
            <label className="flex items-center gap-2 text-xs opacity-60">
              <input type="checkbox" checked={useWeather} onChange={(e) => setUseWeather(e.target.checked)} />
              Use today's weather
            </label>
          </div>
        )}

        <button onClick={handleGenerate} disabled={loading} className="btn-primary">
          {loading ? "Generating..." : "Generate Outfit"}
        </button>

        {error && <p className="text-sm mt-4" style={{ color: "var(--color-madder)" }}>{error}</p>}

        {outfit && (
          <div className="mt-8">
            <div className="flex gap-4 flex-wrap">
              {outfit.items.map((item) => (
                <div key={item._id} className="tag-card w-32 overflow-hidden">
                  <div className="aspect-square" style={{ backgroundColor: "var(--color-muslin)" }}>
                    <div className="tag-card p-4 mt-4">
  <p className="text-xs uppercase opacity-50 font-display mb-2">Share this outfit</p>
  <input
    value={caption}
    onChange={(e) => setCaption(e.target.value)}
    placeholder="Add a caption (optional)"
    className="input-field w-full mb-2"
    maxLength={280}
  />
  <button onClick={handleShare} disabled={sharing || shared} className="btn-primary text-xs">
    {shared ? "Shared ✓" : sharing ? "Sharing..." : "Share to Feed"}
  </button>
</div>
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain" />
                  </div>
                  <p className="text-xs p-2 truncate dashed-divider pt-2">{item.name}</p>
                </div>
              ))}
            </div>

            <div className="tag-card p-4 mt-4">
              <p className="text-sm">{outfit.styleNote}</p>
              <p className="text-xs opacity-50 font-mono mt-2">Color harmony score: {outfit.harmonyScore}%</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default OutfitGeneratorPage;