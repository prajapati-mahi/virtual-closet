import { useState } from "react";
import api from "../api/axios";

const CATEGORIES = ["top", "bottom", "outerwear", "footwear", "accessory"];
const SEASONS = ["spring", "summer", "fall", "winter", "all"];
const OCCASIONS = ["casual", "formal", "party", "work", "gym", "travel"];

function UploadClosetItemForm({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [season, setSeason] = useState([]);
  const [occasion, setOccasion] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggle = (list, setList, value) =>
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !name) {
      setError("Image and name are required");
      return;
    }
    setError("");
    setLoading(true);

    const formData = new FormData();
    formData.append("image", file);
    formData.append("name", name);
    formData.append("category", category);
    season.forEach((s) => formData.append("season", s));
    occasion.forEach((o) => formData.append("occasion", o));

    try {
      const { data } = await api.post("/closet/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onUploaded(data);
      setFile(null);
      setPreview(null);
      setName("");
      setSeason([]);
      setOccasion([]);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 flex flex-col gap-3">
      <p className="text-sm text-neutral-400">Add something you own</p>

      <input type="file" accept="image/*" onChange={handleFileChange} className="text-sm" />
      {preview && <img src={preview} alt="preview" className="w-28 h-28 object-cover rounded-lg" />}

      <input
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm outline-none focus:border-neutral-500"
      />

      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm"
      >
        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>

      <div>
        <p className="text-xs text-neutral-500 mb-1">Season</p>
        <div className="flex flex-wrap gap-1.5">
          {SEASONS.map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => toggle(season, setSeason, s)}
              className={`px-2 py-1 rounded text-xs border ${
                season.includes(s) ? "bg-neutral-100 text-neutral-950 border-neutral-100" : "border-neutral-700 text-neutral-400"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs text-neutral-500 mb-1">Occasion</p>
        <div className="flex flex-wrap gap-1.5">
          {OCCASIONS.map((o) => (
            <button
              type="button"
              key={o}
              onClick={() => toggle(occasion, setOccasion, o)}
              className={`px-2 py-1 rounded text-xs border ${
                occasion.includes(o) ? "bg-neutral-100 text-neutral-950 border-neutral-100" : "border-neutral-700 text-neutral-400"
              }`}
            >
              {o}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-red-400 text-xs">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="bg-neutral-100 text-neutral-950 rounded-lg py-2 text-sm font-medium disabled:opacity-50"
      >
        {loading ? "Removing background..." : "Add to closet"}
      </button>
    </form>
  );
}

export default UploadClosetItemForm;