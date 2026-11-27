import { useState } from "react";
import { Link } from "react-router-dom";
import {
  User,
  Sparkles,
  Activity,
  Layers,
  Save,
  Check,
  Palette,
  Scissors,
  CheckCircle2,
} from "lucide-react";
import api from "../api/axios";
import useAuthStore from "../store/authStore";
import Navbar from "../components/Navbar";

const STYLES = ["casual", "formal", "streetwear", "minimalist", "athleisure", "vintage", "boho"];
const COLOR_OPTIONS = ["Black", "White", "Beige", "Navy", "Olive", "Emerald", "Burgundy", "Camel", "Grey", "Blue"];
const SKIN_TONES = ["fair", "light", "medium", "tan", "deep", "rich"];

function ProfilePage() {
  const { user, updateUser } = useAuthStore();

  const [name, setName] = useState(user?.name || "");
  const [heightCm, setHeightCm] = useState(user?.heightCm || "");
  const [weightKg, setWeightKg] = useState(user?.weightKg || "");
  const [gender, setGender] = useState(user?.gender || "unisex");
  const [age, setAge] = useState(user?.age || "");
  const [skinTone, setSkinTone] = useState(user?.skinTone || "medium");

  const [topSize, setTopSize] = useState(user?.sizes?.top || "M");
  const [bottomSize, setBottomSize] = useState(user?.sizes?.bottom || "32");
  const [shoeSize, setShoeSize] = useState(user?.sizes?.shoe || "8");
  const [fitPreference, setFitPreference] = useState(user?.sizes?.fitPreference || "regular");

  const [favoriteColors, setFavoriteColors] = useState(user?.preferences?.favoriteColors || ["Black", "Beige"]);
  const [stylePreference, setStylePreference] = useState(user?.preferences?.stylePreference || "casual");

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const toggleColor = (c) => {
    setFavoriteColors((prev) =>
      prev.includes(c) ? prev.filter((col) => col !== c) : [...prev, c]
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name,
        heightCm: heightCm ? Number(heightCm) : undefined,
        weightKg: weightKg ? Number(weightKg) : undefined,
        gender,
        age: age ? Number(age) : undefined,
        skinTone,
        sizes: {
          top: topSize,
          bottom: bottomSize,
          shoe: shoeSize,
          fitPreference,
        },
        preferences: {
          stylePreference,
          favoriteColors,
        },
      };

      const { data } = await api.patch("/auth/profile", payload);
      updateUser(data);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      alert("Failed to save profile changes: " + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-400 font-mono">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Personal Style & Sizing Blueprint</span>
            </div>
            <h1 className="font-luxury text-3xl font-bold text-neutral-100 mt-1">
              Personal Styling Profile
            </h1>
            <p className="text-xs text-neutral-400 mt-1 font-mono">{user?.email}</p>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/body-measurements" className="btn-ghost text-xs py-2.5">
              <Activity className="w-4 h-4 text-emerald-400" />
              MediaPipe Body Scans
            </Link>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Identity & Physical Dimensions */}
          <div className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-4">
            <h3 className="font-luxury text-base font-semibold text-neutral-200">1. Physical Proportions</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs text-neutral-400 block mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-400 block mb-1">Height (cm)</label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  placeholder="e.g. 175"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-400 block mb-1">Weight (kg)</label>
                <input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="e.g. 70"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-400 block mb-1">Gender Silhouette</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50 uppercase"
                >
                  <option value="unisex">Unisex</option>
                  <option value="women">Women</option>
                  <option value="men">Men</option>
                  <option value="non-binary">Non-Binary</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-neutral-400 block mb-1">Age</label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 24"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-400 block mb-1">Skin Tone Palette</label>
                <select
                  value={skinTone}
                  onChange={(e) => setSkinTone(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50 capitalize"
                >
                  {SKIN_TONES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Standard Sizes & Fit Preferences */}
          <div className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-4">
            <h3 className="font-luxury text-base font-semibold text-neutral-200">2. Standard Sizes & Fit Style</h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-xs text-neutral-400 block mb-1">Top Size</label>
                <select
                  value={topSize}
                  onChange={(e) => setTopSize(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50 font-mono"
                >
                  {["XS", "S", "M", "L", "XL", "XXL"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-neutral-400 block mb-1">Bottom (Waist in)</label>
                <input
                  type="text"
                  value={bottomSize}
                  onChange={(e) => setBottomSize(e.target.value)}
                  placeholder="e.g. 32"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50 font-mono"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-400 block mb-1">Shoe Size (UK/US)</label>
                <input
                  type="text"
                  value={shoeSize}
                  onChange={(e) => setShoeSize(e.target.value)}
                  placeholder="e.g. 8"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50 font-mono"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-400 block mb-1">Preferred Fit</label>
                <select
                  value={fitPreference}
                  onChange={(e) => setFitPreference(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50 capitalize"
                >
                  <option value="regular">Regular</option>
                  <option value="tight">Slim / Fitted</option>
                  <option value="oversized">Oversized / Relaxed</option>
                </select>
              </div>
            </div>
          </div>

          {/* Style Aesthetics & Favorite Colors */}
          <div className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-4">
            <h3 className="font-luxury text-base font-semibold text-neutral-200">3. Style Aesthetics</h3>

            <div>
              <label className="text-xs text-neutral-400 block mb-2">Primary Aesthetic</label>
              <div className="flex gap-2 flex-wrap">
                {STYLES.map((st) => (
                  <button
                    type="button"
                    key={st}
                    onClick={() => setStylePreference(st)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer ${
                      stylePreference === st
                        ? "bg-amber-400 text-neutral-950 shadow-md"
                        : "bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-neutral-200"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <label className="text-xs text-neutral-400 block mb-2">Favorite Color Palette</label>
              <div className="flex gap-2 flex-wrap">
                {COLOR_OPTIONS.map((col) => (
                  <button
                    type="button"
                    key={col}
                    onClick={() => toggleColor(col)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      favoriteColors.includes(col)
                        ? "bg-emerald-500 text-neutral-950 font-bold"
                        : "bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-neutral-200"
                    }`}
                  >
                    {col}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={saving}
            className="w-full btn-gold py-3 text-xs font-bold rounded-xl cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {saving ? (
              <span>Saving Profile...</span>
            ) : savedSuccess ? (
              <span className="flex items-center gap-1.5 text-emerald-950">
                <Check className="w-4 h-4" /> Profile Updated Successfully
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <Save className="w-4 h-4" /> Save Profile Preferences
              </span>
            )}
          </button>
        </form>
      </main>
    </div>
  );
}

export default ProfilePage;