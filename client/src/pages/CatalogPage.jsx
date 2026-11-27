import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, Sparkles, ArrowUpDown, Layers, ShoppingBag } from "lucide-react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";

const CATEGORIES = [
  { id: "all", label: "All Collections" },
  { id: "top", label: "Tops & Shirts" },
  { id: "bottom", label: "Trousers & Denim" },
  { id: "dress", label: "Dresses" },
  { id: "outerwear", label: "Jackets & Blazers" },
  { id: "footwear", label: "Shoes & Boots" },
  { id: "accessory", label: "Accessories" },
];

function CatalogPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [gender, setGender] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("popular");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 16 };
      if (category !== "all") params.category = category;
      if (gender !== "all") params.gender = gender;
      if (search.trim()) params.search = search.trim();
      if (sort) params.sort = sort;

      const { data } = await api.get("/products", { params });
      setProducts(data.products || []);
      setTotalPages(data.pages || 1);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category, gender, sort, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      <Navbar />

      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-neutral-900/60 via-neutral-950 to-neutral-950 border-b border-neutral-800/80 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Virtual Try-On Catalog</span>
            </div>
            <h1 className="font-luxury text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-neutral-100 leading-tight">
              Curated Luxury <br />
              <span className="text-gold-gradient">Ready For Digital Fit</span>
            </h1>
            <p className="text-sm text-neutral-400 max-w-lg leading-relaxed font-sans-lux">
              Explore 44,000+ curated fashion silhouettes. Test them directly on your body landmarks with AI Virtual Try-On before purchase.
            </p>
          </div>

          <div className="flex gap-4 p-4 rounded-3xl bg-neutral-900/80 border border-neutral-800 shadow-2xl">
            <div className="text-center p-4">
              <p className="font-luxury text-3xl font-bold text-amber-400">44K+</p>
              <p className="text-[11px] text-neutral-400 mt-1 font-mono uppercase">Garments</p>
            </div>
            <div className="w-px bg-neutral-800" />
            <div className="text-center p-4">
              <p className="font-luxury text-3xl font-bold text-emerald-400">98%</p>
              <p className="text-[11px] text-neutral-400 mt-1 font-mono uppercase">Fit Accuracy</p>
            </div>
          </div>
        </div>
      </section>

      {/* Filter and Products Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setCategory(cat.id);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                category === cat.id
                  ? "bg-amber-400 text-neutral-950 shadow-lg shadow-amber-500/20"
                  : "bg-neutral-900/80 text-neutral-400 hover:text-neutral-200 border border-neutral-800 hover:bg-neutral-800"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search, Gender, and Sort Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 rounded-2xl bg-neutral-900/50 border border-neutral-800">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, brand, color..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-amber-500/50"
            />
          </form>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex items-center gap-1 bg-neutral-950 border border-neutral-800 p-1 rounded-xl">
              {["all", "women", "men"].map((g) => (
                <button
                  key={g}
                  onClick={() => {
                    setGender(g);
                    setPage(1);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs uppercase font-mono transition-colors ${
                    gender === g
                      ? "bg-amber-400 text-neutral-950 font-bold"
                      : "text-neutral-400 hover:text-neutral-200"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-300 focus:outline-none focus:border-amber-500/50"
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Catalog Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-80 rounded-2xl skeleton border border-neutral-800/40" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 rounded-3xl bg-neutral-900/30 border border-neutral-800/60 p-8 space-y-4 max-w-lg mx-auto">
            <ShoppingBag className="w-12 h-12 text-neutral-600 mx-auto" />
            <h3 className="text-lg font-luxury font-semibold text-neutral-200">No Catalog Products Found</h3>
            <p className="text-xs text-neutral-400">
              Try changing the search query or selecting a different category filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-6">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-4 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-300 hover:text-neutral-100 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-xs font-mono text-neutral-400 px-3">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-4 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-300 hover:text-neutral-100 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default CatalogPage;