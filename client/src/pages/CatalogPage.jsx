import { useEffect, useState } from "react";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import Navbar from "../components/Navbar";

// at the top of the returned JSX, before the rest of the content:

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
    <div className="min-h-screen bg-neutral-950 text-neutral-100 px-6 py-8 max-w-6xl mx-auto">
      <h1 className="text-2xl font-semibold mb-6">Shop</h1>
      
      <div className="flex flex-wrap gap-3 mb-8">
        <Navbar />
        <input
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-sm outline-none focus:border-neutral-500"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={gender}
          onChange={(e) => setGender(e.target.value)}
          className="bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">All</option>
          {GENDERS.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-neutral-500 text-sm">Loading...</p>
      ) : products.length === 0 ? (
        <p className="text-neutral-500 text-sm">No products found.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
        
      )}
    </div>
    
  );
}

export default CatalogPage;