import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import UploadClosetItemForm from "../components/UploadClosetItemForm";

const CATEGORIES = ["top", "bottom", "outerwear", "footwear", "accessory"];

function MyClosetPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [sort, setSort] = useState("");

  const fetchItems = async () => {
    setLoading(true);
    const params = {};
    if (category) params.category = category;
    if (favoriteOnly) params.favorite = "true";
    if (sort) params.sort = sort;
    const { data } = await api.get("/closet", { params });
    setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, favoriteOnly, sort]);

  const toggleFavorite = async (id) => {
    await api.patch(`/closet/${id}/favorite`);
    fetchItems();
  };

  const markWorn = async (id) => {
    await api.patch(`/closet/${id}/worn`);
    fetchItems();
  };

  const handleDelete = async (id) => {
    await api.delete(`/closet/${id}`);
    fetchItems();
  };

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh", color: "var(--color-ink)" }}>
      <Navbar />
      <div className="px-6 py-8 max-w-6xl mx-auto">
        <h1 className="font-display text-3xl mb-6">My Closet</h1>

        <div className="grid md:grid-cols-4 gap-6">
          <div className="md:col-span-1 flex flex-col gap-4">
            <UploadClosetItemForm onUploaded={() => fetchItems()} />

            <div className="tag-card p-4 flex flex-col gap-3">
              <div>
                <p className="text-xs opacity-50 font-display mb-1">Category</p>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field w-full">
                  <option value="">All</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <p className="text-xs opacity-50 font-display mb-1">Sort</p>
                <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-field w-full">
                  <option value="">Newest</option>
                  <option value="recentlyWorn">Recently worn</option>
                  <option value="mostWorn">Most worn</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={favoriteOnly} onChange={(e) => setFavoriteOnly(e.target.checked)} />
                Favorites only
              </label>
            </div>
          </div>

          <div className="md:col-span-3">
            {loading ? (
              <p className="font-mono text-sm opacity-60">Loading...</p>
            ) : items.length === 0 ? (
              <p className="font-mono text-sm opacity-60">No items match these filters.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {items.map((item) => (
                  <div key={item._id} className="tag-card overflow-hidden">
                    <div className="aspect-square" style={{ backgroundColor: "var(--color-muslin)" }}>
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="p-3 dashed-divider">
                      <div className="flex justify-between items-start pt-2">
                        <p className="text-sm font-medium truncate">{item.name}</p>
                        <button onClick={() => toggleFavorite(item._id)} className="text-lg leading-none" style={{ color: "var(--color-madder)" }}>
                          {item.isFavorite ? "♥" : "♡"}
                        </button>
                      </div>
                      <p className="text-xs uppercase opacity-50 font-display">{item.category} · {item.color}</p>
                      <p className="text-xs opacity-40 font-mono mt-1">
                        {item.source === "purchase" ? "Purchased" : "Uploaded"} · worn {item.wornCount}×
                      </p>
                      <div className="flex gap-2 mt-2">
                        <button onClick={() => markWorn(item._id)} className="text-xs underline opacity-60">Mark worn</button>
                        <button onClick={() => handleDelete(item._id)} className="text-xs underline opacity-40">Remove</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyClosetPage;