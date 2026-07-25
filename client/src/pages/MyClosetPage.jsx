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
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <Navbar />
      <div className="px-6 py-8 max-w-6xl mx-auto">
        <h1 className="text-2xl font-semibold mb-6">My Closet</h1>

        <div className="grid md:grid-cols-4 gap-6">
          <div className="md:col-span-1 flex flex-col gap-4">
            <UploadClosetItemForm onUploaded={() => fetchItems()} />

            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex flex-col gap-3">
              <div>
                <p className="text-xs text-neutral-500 mb-1">Category</p>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1.5 text-sm w-full"
                >
                  <option value="">All</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <p className="text-xs text-neutral-500 mb-1">Sort</p>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1.5 text-sm w-full"
                >
                  <option value="">Newest</option>
                  <option value="recentlyWorn">Recently worn</option>
                  <option value="mostWorn">Most worn</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={favoriteOnly}
                  onChange={(e) => setFavoriteOnly(e.target.checked)}
                />
                Favorites only
              </label>
            </div>
          </div>

          <div className="md:col-span-3">
            {loading ? (
              <p className="text-neutral-500 text-sm">Loading...</p>
            ) : items.length === 0 ? (
              <p className="text-neutral-500 text-sm">No items match these filters.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {items.map((item) => (
                  <div key={item._id} className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
                    <div className="aspect-square bg-neutral-950">
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="p-2.5">
                      <div className="flex justify-between items-start">
                        <p className="text-sm font-medium truncate">{item.name}</p>
                        <button onClick={() => toggleFavorite(item._id)} className="text-lg leading-none">
                          {item.isFavorite ? "♥" : "♡"}
                        </button>
                      </div>
                      <p className="text-xs text-neutral-500 capitalize">{item.category} · {item.color}</p>
                      <p className="text-xs text-neutral-600 mt-1">
                        {item.source === "purchase" ? "Purchased" : "Uploaded"} · worn {item.wornCount}×
                      </p>
                      <div className="flex gap-2 mt-2">
                        <button onClick={() => markWorn(item._id)} className="text-xs underline text-neutral-400">
                          Mark worn
                        </button>
                        <button onClick={() => handleDelete(item._id)} className="text-xs underline text-neutral-500">
                          Remove
                        </button>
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