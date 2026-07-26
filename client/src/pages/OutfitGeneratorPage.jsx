import { useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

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

  const handleGenerate = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/outfits/generate", { occasion, season, mood });
      setOutfit(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not generate an outfit");
      setOutfit(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <Navbar />
      <div className="px-6 py-8 max-w-2xl mx-auto">
        <h1 className="text-2xl font-semibold mb-1">Outfit Generator</h1>
        <p className="text-neutral-400 text-sm mb-6">
          Picks a color-compatible outfit from My Closet.
        </p>

        <div className="flex flex-wrap gap-3 mb-6">
          <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className="bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-sm">
            {OCCASIONS.map((o) => <option key={o} value={o}>{o || "Any occasion"}</option>)}
          </select>
          <select value={season} onChange={(e) => setSeason(e.target.value)} className="bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-sm">
            {SEASONS.map((s) => <option key={s} value={s}>{s || "Any season"}</option>)}
          </select>
          <select value={mood} onChange={(e) => setMood(e.target.value)} className="bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-sm">
            {MOODS.map((m) => <option key={m} value={m}>{m || "Any mood"}</option>)}
          </select>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="bg-neutral-100 text-neutral-950 rounded-lg px-5 py-2.5 text-sm font-medium disabled:opacity-50"
        >
          {loading ? "Generating..." : "Generate Outfit"}
        </button>

        {error && <p className="text-amber-400 text-sm mt-4">{error}</p>}

        {outfit && (
          <div className="mt-8">
            <div className="flex gap-4 flex-wrap">
              {outfit.items.map((item) => (
                <div key={item._id} className="w-32 bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
                  <div className="aspect-square bg-neutral-950">
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain" />
                  </div>
                  <p className="text-xs p-2 truncate">{item.name}</p>
                </div>
              ))}
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 mt-4">
              <p className="text-sm">{outfit.styleNote}</p>
              <p className="text-xs text-neutral-500 mt-2">Color harmony score: {outfit.harmonyScore}%</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default OutfitGeneratorPage;