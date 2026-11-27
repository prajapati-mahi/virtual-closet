import { useState } from "react";
import { Upload, Sparkles, X, Check, Image as ImageIcon, Tag, DollarSign, Layers } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/axios";

const CATEGORIES = ["top", "bottom", "outerwear", "footwear", "accessory", "dress"];
const SEASONS = ["spring", "summer", "fall", "winter", "all"];
const OCCASIONS = ["casual", "formal", "party", "work", "gym", "travel", "streetwear"];
const FABRICS = ["cotton", "denim", "silk", "wool", "linen", "leather", "knitwear", "synthetic"];
const PATTERNS = ["solid", "striped", "floral", "plaid", "printed", "checkered"];

function UploadClosetItemForm({ onUploaded, onClose }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("top");
  const [brand, setBrand] = useState("Custom");
  const [collectionName, setCollectionName] = useState("Main");
  const [price, setPrice] = useState("");
  const [season, setSeason] = useState(["all"]);
  const [occasion, setOccasion] = useState(["casual"]);
  const [fabric, setFabric] = useState("cotton");
  const [pattern, setPattern] = useState("solid");
  const [color, setColor] = useState("");
  const [detectedData, setDetectedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggle = (list, setList, value) =>
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));

    // Auto-fill initial guess from filename
    const cleanName = f.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
    if (!name) setName(cleanName);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a clothing photo");
      return;
    }
    setError("");
    setLoading(true);

    const formData = new FormData();
    formData.append("image", file);
    formData.append("name", name || "Wardrobe Item");
    formData.append("category", category);
    formData.append("brand", brand);
    formData.append("collectionName", collectionName);
    if (price) formData.append("price", price);
    if (color) formData.append("color", color);
    if (fabric) formData.append("fabric", fabric);
    if (pattern) formData.append("pattern", pattern);
    season.forEach((s) => formData.append("season", s));
    occasion.forEach((o) => formData.append("occasion", o));

    try {
      const { data } = await api.post("/closet/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (onUploaded) onUploaded(data);
      if (onClose) onClose();
    } catch (err) {
      setError(err.response?.data?.message || "AI Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 text-neutral-100 max-w-2xl mx-auto shadow-2xl space-y-5">
      {/* Modal Header */}
      <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/30">
            <Sparkles className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h3 className="font-luxury text-lg font-semibold text-neutral-100">AI Closet Smart Upload</h3>
            <p className="text-xs text-neutral-400">
              Automatic background removal, color extraction, and attribute tagging
            </p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-100 rounded-lg hover:bg-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Drag-and-drop / Upload Area */}
        <div className="relative border-2 border-dashed border-neutral-800 hover:border-amber-500/40 rounded-xl p-6 transition-all text-center group cursor-pointer bg-neutral-950/50">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
          />

          {preview ? (
            <div className="flex items-center justify-center gap-4">
              <img
                src={preview}
                alt="Selected garment preview"
                className="w-28 h-28 object-contain bg-neutral-900 rounded-xl p-1 border border-neutral-700 shadow-md"
              />
              <div className="text-left space-y-1">
                <p className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                  <Check className="w-4 h-4" /> Ready for AI Preprocessing
                </p>
                <p className="text-xs text-neutral-400 max-w-xs truncate">{file?.name}</p>
                <p className="text-[11px] text-neutral-500">Click or drag another image to replace</p>
              </div>
            </div>
          ) : (
            <div className="space-y-2 py-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 group-hover:text-amber-400 group-hover:border-amber-500/40 transition-colors">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-200">Upload clothing photo</p>
                <p className="text-xs text-neutral-500">PNG, JPG, or WEBP. Clear front shot works best.</p>
              </div>
            </div>
          )}
        </div>

        {/* Garment Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-neutral-400 font-medium block mb-1">Item Title / Name</label>
            <input
              placeholder="e.g. Linen Relaxed Overshirt"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-200 focus:outline-none focus:border-amber-500/50"
            />
          </div>

          <div>
            <label className="text-xs text-neutral-400 font-medium block mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-200 focus:outline-none focus:border-amber-500/50 uppercase"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-neutral-400 font-medium block mb-1">Collection Capsule</label>
            <input
              placeholder="e.g. Main, Summer 2026, Work Wear"
              value={collectionName}
              onChange={(e) => setCollectionName(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-200 focus:outline-none focus:border-amber-500/50"
            />
          </div>

          <div>
            <label className="text-xs text-neutral-400 font-medium block mb-1">Estimated Purchase Price (₹)</label>
            <input
              type="number"
              placeholder="e.g. 1999 (for cost-per-wear)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-200 focus:outline-none focus:border-amber-500/50"
            />
          </div>
        </div>

        {/* AI Tagging Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="text-xs text-neutral-400 font-medium block mb-1">Fabric Type</label>
            <select
              value={fabric}
              onChange={(e) => setFabric(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-200 focus:outline-none focus:border-amber-500/50 capitalize"
            >
              {FABRICS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-neutral-400 font-medium block mb-1">Pattern</label>
            <select
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-200 focus:outline-none focus:border-amber-500/50 capitalize"
            >
              {PATTERNS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Season Multi-pills */}
        <div>
          <label className="text-xs text-neutral-400 font-medium block mb-1.5">Seasonality</label>
          <div className="flex flex-wrap gap-1.5">
            {SEASONS.map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => toggle(season, setSeason, s)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  season.includes(s)
                    ? "bg-amber-400 text-neutral-950 font-semibold"
                    : "bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-neutral-200"
                }`}
              >
                {s.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Occasion Multi-pills */}
        <div>
          <label className="text-xs text-neutral-400 font-medium block mb-1.5">Occasions</label>
          <div className="flex flex-wrap gap-1.5">
            {OCCASIONS.map((o) => (
              <button
                type="button"
                key={o}
                onClick={() => toggle(occasion, setOccasion, o)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all capitalize ${
                  occasion.includes(o)
                    ? "bg-emerald-500 text-neutral-950 font-semibold"
                    : "bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-neutral-200"
                }`}
              >
                {o}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-red-400 text-xs py-1">{error}</p>}

        {/* Submit Action */}
        <button
          type="submit"
          disabled={loading || !file}
          className="w-full btn-gold py-3 text-sm font-semibold rounded-xl cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 animate-spin text-neutral-950" />
              AI Analyzing & Preprocessing...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Add to Wardrobe
            </span>
          )}
        </button>
      </form>
    </div>
  );
}

export default UploadClosetItemForm;