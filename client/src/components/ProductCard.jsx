import { Link } from "react-router-dom";

function ProductCard({ product }) {
  return (
    <Link
      to={`/products/${product._id}`}
      className="group block bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden hover:border-neutral-600 transition"
    >
      <div className="aspect-[3/4] overflow-hidden bg-neutral-950">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
      </div>
      <div className="p-3">
        <p className="text-sm font-medium truncate">{product.name}</p>
        <p className="text-xs text-neutral-500 capitalize mt-0.5">{product.category}</p>
        <p className="text-sm font-semibold mt-1.5">₹{product.price}</p>
      </div>
    </Link>
  );
}

export default ProductCard;