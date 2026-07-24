import { useState } from "react";
import api from "../api/axios";

const CATEGORIES = ["top", "bottom", "outerwear", "footwear", "accessory"];

function UploadItemForm({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [color, setColor] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Choose an image first");
      return;
    }
    setError("");
    setLoading(true);

    const formData = new FormData();
    formData.append("image", file);
    formData.append("name", name);
    formData.append("category", category);
    formData.append("color", color);

    try {
      const { data } = await api.post("/closet", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onUploaded(data);
      setFile(null);
      setPreview(null);
      setName("");
      setColor("");
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 flex flex-col gap-3">
      <label className="text-sm text-neutral-400">Add an item</label>

      <input type="file" accept="image/*" onChange={handleFileChange} className="text-sm" />

      {preview && (
        <img src={preview} alt="preview" className="w-32 h-32 object-cover rounded-lg border border-neutral-800" />
      )}

      <input
        placeholder="Name (e.g. Blue denim jacket)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm outline-none focus:border-neutral-500"
      />

      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm outline-none focus:border-neutral-500"
      >
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <input
        placeholder="Color (optional)"
        value={color}
        onChange={(e) => setColor(e.target.value)}
        className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm outline-none focus:border-neutral-500"
      />

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="bg-neutral-100 text-neutral-950 rounded-lg py-2 text-sm font-medium disabled:opacity-50"
      >
        {loading ? "Uploading..." : "Add to closet"}
      </button>
    </form>
  );
}

export default UploadItemForm;