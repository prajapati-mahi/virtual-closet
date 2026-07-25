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
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <Navbar />
      <div className="px-6 py-8 max-w-6xl mx-auto">
        <h1 className="text-2xl font-semibold mb-6">Wishlist</h1>
        {products.length === 0 ? (
          <p className="text-neutral-500 text-sm">Nothing saved yet.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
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