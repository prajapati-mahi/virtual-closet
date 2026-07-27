import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";

const CATEGORIES = ["top", "bottom", "outerwear", "footwear", "accessory"];
const GENDERS = ["men", "women", "unisex"];

function CatalogPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
  const [gender, setGender] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (category) params.category = category;
    if (gender) params.gender = gender;
    if (search) params.search = search;

    api.get("/products", { params }).then(({ data }) => {
      setProducts(data.products);
      setLoading(false);
    });
  }, [category, gender, search]);

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh" }}>
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 pt-16 pb-10">
        <p className="font-mono text-xs mb-3" style={{ color: "var(--color-madder)" }}>
          — TRY BEFORE YOU BUY —
        </p>
        <h1 className="font-display text-5xl mb-4" style={{ color: "var(--color-ink)" }}>
          See it on yourself,<br />before it's in your cart.
        </h1>
        <p className="text-sm max-w-md opacity-70" style={{ color: "var(--color-ink)" }}>
          Upload a photo, preview how it fits, and get a size recommendation —
          all before you buy.
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-6 pb-16">
        <div className="dashed-divider pt-6 mb-6 flex flex-wrap gap-3">
          <input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field"
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field">
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={gender} onChange={(e) => setGender(e.target.value)} className="input-field">
            <option value="">All</option>
            {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>

        {loading ? (
          <p className="font-mono text-sm opacity-60">Loading...</p>
        ) : products.length === 0 ? (
          <p className="font-mono text-sm opacity-60">No products found.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CatalogPage;