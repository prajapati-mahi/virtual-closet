import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Shirt,
  Sparkles,
  Plus,
  Search,
  Filter,
  Heart,
  Archive,
  CheckCircle2,
  Trash2,
  Layers,
  Camera,
  RotateCcw,
  BarChart2,
  Tag,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import UploadClosetItemForm from "../components/UploadClosetItemForm";

const CATEGORIES = [
  { id: "all", label: "All Items" },
  { id: "top", label: "Tops & Shirts" },
  { id: "bottom", label: "Bottoms & Pants" },
  { id: "dress", label: "Dresses" },
  { id: "outerwear", label: "Outerwear" },
  { id: "footwear", label: "Footwear" },
  { id: "accessory", label: "Accessories" },
];

function MyClosetPage() {
  const [items, setItems] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [archivedOnly, setArchivedOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [showUploadModal, setShowUploadModal] = useState(false);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== "all") params.category = category;
      if (favoriteOnly) params.favorite = "true";
      if (archivedOnly) params.archived = "true";
      if (search.trim()) params.search = search.trim();
      if (sort) params.sort = sort;

      const [itemsRes, analyticsRes] = await Promise.all([
        api.get("/closet", { params }),
        api.get("/closet/analytics"),
      ]);

      setItems(itemsRes.data || []);
      setAnalytics(analyticsRes.data || null);
    } catch (err) {
      console.error("Failed to load closet:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [category, favoriteOnly, archivedOnly, sort]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchItems();
  };

  const toggleFavorite = async (id) => {
    try {
      await api.patch(`/closet/${id}/favorite`);
      setItems((prev) =>
        prev.map((item) => (item._id === id ? { ...item, isFavorite: !item.isFavorite } : item))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const toggleArchive = async (id) => {
    try {
      await api.patch(`/closet/${id}/archive`);
      fetchItems();
    } catch (err) {
      console.error(err);
    }
  };

  const markWorn = async (id) => {
    try {
      const { data } = await api.patch(`/closet/${id}/worn`);
      setItems((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, wornCount: data.wornCount, lastWornAt: data.lastWornAt } : item
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to remove this piece from your closet?")) {
      try {
        await api.delete(`/closet/${id}`);
        setItems((prev) => prev.filter((item) => item._id !== id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Header & Quick Metrics */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-400 font-mono">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Personal Digital Wardrobe</span>
            </div>
            <h1 className="font-luxury text-3xl sm:text-4xl font-bold text-neutral-100 mt-1">
              My Smart Closet
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/analytics" className="btn-ghost text-xs py-2.5">
              <BarChart2 className="w-4 h-4 text-emerald-400" />
              Closet Analytics
            </Link>
            <button onClick={() => setShowUploadModal(true)} className="btn-gold text-xs py-2.5">
              <Plus className="w-4 h-4" />
              Add Garment
            </button>
          </div>
        </div>

        {/* Wardrobe Summary Bar */}
        {analytics && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800">
              <p className="text-[11px] text-neutral-400 uppercase tracking-wider font-mono">Total Wardrobe</p>
              <p className="text-2xl font-luxury font-bold text-neutral-100 mt-1">{analytics.totalItems} Items</p>
            </div>
            <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800">
              <p className="text-[11px] text-neutral-400 uppercase tracking-wider font-mono">Utilization Rate</p>
              <p className="text-2xl font-luxury font-bold text-emerald-400 mt-1">{analytics.utilizationPercent}%</p>
            </div>
            <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800">
              <p className="text-[11px] text-neutral-400 uppercase tracking-wider font-mono">Unworn Pieces</p>
              <p className="text-2xl font-luxury font-bold text-amber-400 mt-1">{analytics.neverWornCount}</p>
            </div>
            <div className="p-4 rounded-xl bg-neutral-900/60 border border-neutral-800">
              <p className="text-[11px] text-neutral-400 uppercase tracking-wider font-mono">Estimated Value</p>
              <p className="text-2xl font-luxury font-bold text-neutral-100 mt-1">
                ₹{analytics.totalEstimatedValue?.toLocaleString() || "0"}
              </p>
            </div>
          </div>
        )}

        {/* Category Pills Slider */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                category === cat.id
                  ? "bg-amber-400 text-neutral-950 shadow-lg shadow-amber-500/20"
                  : "bg-neutral-900/80 text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800 border border-neutral-800"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search & Action Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-2xl bg-neutral-900/50 border border-neutral-800">
          {/* Search form */}
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by color, fabric, brand..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-amber-500/50"
            />
          </form>

          {/* Quick Filter Buttons */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <button
              onClick={() => setFavoriteOnly(!favoriteOnly)}
              className={`px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-colors ${
                favoriteOnly
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                  : "bg-neutral-950 text-neutral-400 hover:text-neutral-200 border border-neutral-800"
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${favoriteOnly ? "fill-rose-400 text-rose-400" : ""}`} />
              Favorites
            </button>

            <button
              onClick={() => setArchivedOnly(!archivedOnly)}
              className={`px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-colors ${
                archivedOnly
                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/40"
                  : "bg-neutral-950 text-neutral-400 hover:text-neutral-200 border border-neutral-800"
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              {archivedOnly ? "Viewing Archived" : "Archive"}
            </button>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-300 focus:outline-none focus:border-amber-500/50"
            >
              <option value="newest">Newest Added</option>
              <option value="mostWorn">Most Worn</option>
              <option value="leastWorn">Least Worn (Rotate)</option>
              <option value="recentlyWorn">Recently Worn</option>
            </select>
          </div>
        </div>

        {/* Closet Items Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="rounded-2xl p-4 skeleton h-72 border border-neutral-800/40" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20 rounded-3xl bg-neutral-900/30 border border-neutral-800/60 p-8 space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 mx-auto flex items-center justify-center text-amber-400">
              <Shirt className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-luxury font-semibold text-neutral-200">No Wardrobe Items Found</h3>
              <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
                {search || favoriteOnly || archivedOnly
                  ? "Try adjusting your search criteria or filter tags."
                  : "Start digitizing your real wardrobe with AI automatic background removal and smart classification."}
              </p>
            </div>
            <button onClick={() => setShowUploadModal(true)} className="btn-gold text-xs px-5 py-2.5 mx-auto">
              <Plus className="w-4 h-4" />
              Upload First Piece
            </button>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  key={item._id}
                  className="group rounded-2xl bg-neutral-900/80 border border-neutral-800/80 hover:border-amber-500/30 overflow-hidden flex flex-col transition-all duration-300 shadow-lg hover:shadow-2xl hover:shadow-black/60"
                >
                  {/* Garment Image Container */}
                  <div className="relative aspect-square bg-gradient-to-b from-neutral-900 to-neutral-950 p-4 flex items-center justify-center overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Top action pill badges */}
                    <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-neutral-950/80 border border-neutral-700 text-neutral-300">
                        {item.category}
                      </span>
                      {item.color && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-neutral-950/80 border border-neutral-700 text-amber-300">
                          {item.color}
                        </span>
                      )}
                    </div>

                    {/* Favorite Button */}
                    <button
                      onClick={() => toggleFavorite(item._id)}
                      className="absolute top-3 right-3 p-2 rounded-full bg-neutral-950/80 border border-neutral-700 hover:border-rose-400 text-neutral-400 hover:text-rose-400 transition-colors cursor-pointer"
                      title="Toggle Favorite"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${item.isFavorite ? "fill-rose-500 text-rose-500" : ""}`}
                      />
                    </button>
                  </div>

                  {/* Garment Details & Actions */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3 bg-neutral-900/90 border-t border-neutral-800">
                    <div>
                      <h4 className="font-medium text-sm text-neutral-100 truncate group-hover:text-amber-300 transition-colors">
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        {item.fabric || "Cotton"} · {item.pattern || "Solid"} · {item.brand || "Custom"}
                      </p>
                      <p className="text-[11px] text-neutral-500 font-mono mt-1">
                        Worn {item.wornCount} times {item.price ? `· ₹${Math.round(item.price / (item.wornCount || 1))}/wear` : ""}
                      </p>
                    </div>

                    {/* Action Bar */}
                    <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between gap-1 text-xs">
                      <button
                        onClick={() => markWorn(item._id)}
                        className="p-1.5 rounded-lg bg-neutral-950 hover:bg-emerald-950 text-neutral-400 hover:text-emerald-400 transition-colors flex items-center gap-1 text-[11px]"
                        title="Mark as worn today"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        Log Wear
                      </button>

                      <div className="flex items-center gap-1">
                        <Link
                          to="/try-on"
                          state={{ product: item }}
                          className="p-1.5 rounded-lg bg-neutral-950 hover:bg-amber-950 text-neutral-400 hover:text-amber-400 transition-colors"
                          title="Try On Virtually"
                        >
                          <Camera className="w-3.5 h-3.5" />
                        </Link>

                        <button
                          onClick={() => toggleArchive(item._id)}
                          className="p-1.5 rounded-lg bg-neutral-950 hover:bg-purple-950 text-neutral-400 hover:text-purple-400 transition-colors"
                          title={item.isArchived ? "Unarchive" : "Archive"}
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDelete(item._id)}
                          className="p-1.5 rounded-lg bg-neutral-950 hover:bg-red-950 text-neutral-400 hover:text-red-400 transition-colors"
                          title="Delete piece"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </main>

      {/* AI Smart Upload Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <UploadClosetItemForm
                onUploaded={() => {
                  fetchItems();
                  setShowUploadModal(false);
                }}
                onClose={() => setShowUploadModal(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default MyClosetPage;