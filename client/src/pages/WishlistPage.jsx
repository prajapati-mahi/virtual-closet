import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";

function WishlistPage() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get("/wishlist").then(({ data }) => setProducts(data));
  }, []);

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh", color: "var(--color-ink)" }}>
      <Navbar />
      <div className="px-6 py-8 max-w-6xl mx-auto">
        <h1 className="font-display text-3xl mb-6">Wishlist</h1>
        {products.length === 0 ? (
          <p className="font-mono text-sm opacity-60">Nothing saved yet.</p>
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

export default WishlistPage;