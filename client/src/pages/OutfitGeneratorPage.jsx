import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Sun,
  CloudRain,
  Heart,
  Calendar,
  Camera,
  Share2,
  Check,
  TrendingUp,
  Sliders,
  ChevronRight,
  Layers,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import useWeatherStore from "../store/weatherStore";

const OCCASIONS = [
  { id: "casual", label: "Casual Everyday" },
  { id: "work", label: "Office & Workwear" },
  { id: "party", label: "Evening & Party" },
  { id: "formal", label: "Formal Event" },
  { id: "streetwear", label: "Streetwear & Edge" },
  { id: "travel", label: "Travel & Airport" },
  { id: "gym", label: "Athleisure & Sport" },
];

function OutfitGeneratorPage() {
  const [occasion, setOccasion] = useState("casual");
  const [selectedSeason, setSelectedSeason] = useState("all");
  const [useLiveWeather, setUseLiveWeather] = useState(true);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [savedOutfitIds, setSavedOutfitIds] = useState(new Set());
  const [shareSuccessId, setShareSuccessId] = useState(null);

  const { weather, fetchWeather } = useWeatherStore();

  useEffect(() => {
    fetchWeather();
    handleGenerateOutfits();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerateOutfits = async () => {
    setLoading(true);
    setError("");
    try {
      const payload = {
        occasion,
        season: selectedSeason,
        weather: useLiveWeather && weather ? { temp: weather.temp, condition: weather.condition } : { temp: 24, condition: "Clear" },
      };

      const { data } = await api.post("/outfits/generate", payload);
      setRecommendations(data.recommendations || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to generate recommendations. Ensure you have tops and bottoms in your closet.");
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveOutfit = async (outfit) => {
    try {
      await api.post("/outfits/save", {
        items: outfit.items.map((i) => i._id),
        occasion,
        harmonyScore: outfit.scores?.colorScore || 85,
        weatherScore: outfit.scores?.weatherScore || 90,
        occasionScore: outfit.scores?.occasionScore || 90,
        styleNote: outfit.explanation,
      });
      setSavedOutfitIds((prev) => new Set(prev).add(outfit.id));
    } catch (err) {
      console.error("Save outfit error:", err);
    }
  };

  const handleShareToFeed = async (outfit) => {
    try {
      await api.post("/posts", {
        items: outfit.items.map((i) => ({
          name: i.name,
          imageUrl: i.imageUrl,
          category: i.category,
        })),
        caption: `Today's AI Curated Look: ${outfit.mood}`,
        styleNote: outfit.explanation,
      });
      setShareSuccessId(outfit.id);
      setTimeout(() => setShareSuccessId(null), 3000);
    } catch (err) {
      alert("Failed to share outfit to feed");
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-400 font-mono">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Multi-Factor AI Styling Algorithm</span>
            </div>
            <h1 className="font-luxury text-3xl sm:text-4xl font-bold text-neutral-100 mt-1">
              AI Outfit Recommendations
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              5 ranked outfit combinations synthesized from your closet, real-time weather, and color wheel harmony.
            </p>
          </div>

          <button
            onClick={handleGenerateOutfits}
            disabled={loading}
            className="btn-gold text-xs px-5 py-3 rounded-xl cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 animate-spin" />
                Synthesizing Looks...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Regenerate 5 Looks
              </span>
            )}
          </button>
        </div>

        {/* Input Parameters Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800">
          {/* Occasion Selector */}
          <div>
            <label className="text-xs text-neutral-400 font-medium block mb-1">Target Occasion</label>
            <select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50"
            >
              {OCCASIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          {/* Season Selector */}
          <div>
            <label className="text-xs text-neutral-400 font-medium block mb-1">Season Context</label>
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50 uppercase"
            >
              <option value="all">All Season / Current</option>
              <option value="summer">Summer / Warm</option>
              <option value="winter">Winter / Cold</option>
              <option value="spring">Spring</option>
              <option value="fall">Fall / Autumn</option>
            </select>
          </div>

          {/* Weather Integration Toggle */}
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-950 border border-neutral-800">
            <div className="flex items-center gap-2">
              {weather?.isRaining ? (
                <CloudRain className="w-4 h-4 text-blue-400" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
              <div>
                <p className="text-xs font-semibold text-neutral-200">
                  {weather ? `${weather.temp}°C · ${weather.city?.split(",")[0]}` : "Live Weather"}
                </p>
                <p className="text-[10px] text-neutral-500">Auto-align layers to climate</p>
              </div>
            </div>

            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={useLiveWeather}
                onChange={(e) => setUseLiveWeather(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-neutral-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500" />
            </label>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-red-950/40 border border-red-800/60 text-red-200 text-xs">
            <p className="font-semibold">{error}</p>
            <Link to="/my-closet" className="underline mt-1 inline-block text-amber-300">
              Go to My Closet to upload tops & bottoms →
            </Link>
          </div>
        )}

        {/* 5 Recommendations List */}
        {loading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-64 rounded-3xl skeleton border border-neutral-800/40" />
            ))}
          </div>
        ) : recommendations.length === 0 ? (
          <div className="text-center py-20 rounded-3xl bg-neutral-900/40 border border-neutral-800/60 p-8 space-y-4 max-w-lg mx-auto">
            <Sparkles className="w-12 h-12 text-amber-400 mx-auto" />
            <h3 className="text-lg font-luxury font-semibold text-neutral-200">Generate Your 5 Curated Looks</h3>
            <p className="text-xs text-neutral-400">
              Click the button above to run our ranking engine across your wardrobe inventory.
            </p>
            <button onClick={handleGenerateOutfits} className="btn-gold text-xs px-6 py-2.5 mx-auto">
              Generate Now
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {recommendations.map((outfit, index) => {
              const isSaved = savedOutfitIds.has(outfit.id);
              const isShared = shareSuccessId === outfit.id;

              return (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  key={outfit.id}
                  className="rounded-3xl bg-neutral-900/80 border border-neutral-800/80 hover:border-amber-500/30 p-6 shadow-xl space-y-6 transition-all"
                >
                  {/* Outfit Card Top Info */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-800">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center justify-center font-luxury font-bold text-sm">
                        #{index + 1}
                      </div>
                      <div>
                        <h3 className="font-luxury text-lg font-bold text-neutral-100">{outfit.mood}</h3>
                        <p className="text-xs text-neutral-400 font-mono">
                          Ranked Look {index + 1} of 5 · {occasion.toUpperCase()}
                        </p>
                      </div>
                    </div>

                    {/* Multi-Score Badges */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>Match {outfit.confidenceScore}%</span>
                      </div>
                      <div className="px-3 py-1 rounded-full bg-neutral-950 border border-neutral-800 text-neutral-300 text-xs font-mono">
                        Harmony {outfit.scores?.colorScore}%
                      </div>
                      <div className="px-3 py-1 rounded-full bg-neutral-950 border border-neutral-800 text-neutral-300 text-xs font-mono">
                        Weather {outfit.scores?.weatherScore}%
                      </div>
                    </div>
                  </div>

                  {/* Garments Visual Collage */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                    {outfit.items.map((garment) => (
                      <div
                        key={garment._id}
                        className="rounded-2xl bg-neutral-950 border border-neutral-800/80 p-3 flex flex-col justify-between group hover:border-amber-500/40 transition-colors"
                      >
                        <div className="aspect-square flex items-center justify-center p-2">
                          <img
                            src={garment.imageUrl}
                            alt={garment.name}
                            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <div className="pt-2 border-t border-neutral-900 text-left">
                          <span className="text-[10px] font-mono uppercase text-amber-400 block">
                            {garment.category}
                          </span>
                          <p className="text-xs font-medium text-neutral-200 truncate mt-0.5">{garment.name}</p>
                          <p className="text-[10px] text-neutral-500">{garment.color}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* AI Stylist Reasoning Box */}
                  <div className="p-4 rounded-2xl bg-neutral-950/70 border border-neutral-800 space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Stylist Note & Harmony Analysis</span>
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed font-sans-lux">
                      "{outfit.explanation}"
                    </p>
                  </div>

                  {/* Bottom Action Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleSaveOutfit(outfit)}
                        disabled={isSaved}
                        className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isSaved
                            ? "bg-emerald-950/80 text-emerald-300 border border-emerald-500/40"
                            : "bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700"
                        }`}
                      >
                        {isSaved ? <Check className="w-3.5 h-3.5" /> : <Heart className="w-3.5 h-3.5" />}
                        {isSaved ? "Saved in History" : "Save Outfit"}
                      </button>

                      <button
                        onClick={() => handleShareToFeed(outfit)}
                        disabled={isShared}
                        className="px-3 py-2 rounded-xl text-xs font-medium bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5 text-amber-400" />
                        {isShared ? "Shared to Feed ✓" : "Post to Feed"}
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        to="/try-on"
                        state={{ product: outfit.items[0] }}
                        className="btn-ghost text-xs px-3 py-2 rounded-xl"
                      >
                        <Camera className="w-3.5 h-3.5 text-amber-400" />
                        Try-On Top
                      </Link>

                      <Link
                        to="/calendar-packing"
                        className="btn-ghost text-xs px-3 py-2 rounded-xl"
                      >
                        <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                        Schedule on Calendar
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default OutfitGeneratorPage;