import { Link } from "react-router-dom";
import { Star, Heart, Camera, ShoppingBag } from "lucide-react";
import { useState } from "react";
import api from "../api/axios";

function ProductCard({ product }) {
  const [isWishlisted, setIsWishlisted] = useState(false);

  const toggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (isWishlisted) {
        await api.delete(`/wishlist/${product._id}`);
        setIsWishlisted(false);
      } else {
        await api.post("/wishlist", { productId: product._id });
        setIsWishlisted(true);
      }
    } catch (err) {
      console.warn("Wishlist toggle:", err);
      setIsWishlisted(!isWishlisted);
    }
  };

  return (
    <div className="group relative rounded-2xl bg-neutral-900/70 border border-neutral-800/80 hover:border-amber-500/30 overflow-hidden flex flex-col transition-all duration-300 shadow-lg hover:shadow-2xl hover:shadow-black/70">
      {/* Product Media */}
      <Link to={`/products/${product._id}`} className="relative aspect-[3/4] bg-neutral-950 overflow-hidden block">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          <span className="px-2 py-0.5 rounded-full text-[9px] uppercase font-mono tracking-wider bg-neutral-950/80 backdrop-blur-md border border-neutral-700 text-neutral-200">
            {product.category}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-400 text-neutral-950">
              SALE
            </span>
          )}
        </div>

        {/* Quick Actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={toggleWishlist}
            className="p-2 rounded-full bg-neutral-950/90 border border-neutral-700 hover:border-rose-400 text-neutral-300 hover:text-rose-400 transition-colors cursor-pointer"
            title="Wishlist"
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
          </button>
        </div>

        {/* Try-On Hover Button */}
        <Link
          to="/try-on"
          state={{ product }}
          className="absolute bottom-3 left-3 right-3 py-2 rounded-xl bg-neutral-950/90 backdrop-blur-md border border-neutral-700 hover:border-amber-400 text-xs font-semibold text-neutral-200 hover:text-amber-300 flex items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-lg"
        >
          <Camera className="w-3.5 h-3.5 text-amber-400" />
          Virtual Try-On
        </Link>
      </Link>

      {/* Product Details */}
      <div className="p-4 flex-1 flex flex-col justify-between bg-neutral-900/90 border-t border-neutral-800 space-y-2">
        <div>
          <div className="flex items-center justify-between text-[11px] text-neutral-400">
            <span>{product.brand || "Aura Studio"}</span>
            <div className="flex items-center gap-1 text-amber-400 font-semibold">
              <Star className="w-3 h-3 fill-amber-400" />
              <span>{product.rating || "4.8"}</span>
            </div>
          </div>
          <Link
            to={`/products/${product._id}`}
            className="font-medium text-sm text-neutral-100 truncate block group-hover:text-amber-300 transition-colors mt-0.5"
          >
            {product.name}
          </Link>
        </div>

        <div className="flex items-baseline justify-between pt-1 border-t border-neutral-800/80">
          <div className="flex items-baseline gap-2">
            <span className="font-luxury font-bold text-base text-neutral-100">
              ₹{product.price?.toLocaleString()}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-neutral-500 line-through">
                ₹{product.originalPrice?.toLocaleString()}
              </span>
            )}
          </div>
          <span className="text-[10px] text-emerald-400 font-mono">In Stock</span>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;