import { Link } from "react-router-dom";

function ProductCard({ product }) {
  return (
    <Link to={`/products/${product._id}`} className="tag-card block overflow-hidden">
      <div className="aspect-[3/4] overflow-hidden" style={{ backgroundColor: "var(--color-muslin)" }}>
        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
      </div>
      <div className="p-3 dashed-divider">
        <p className="text-sm font-medium truncate pt-2" style={{ color: "var(--color-ink)" }}>
          {product.name}
        </p>
        <p className="text-xs uppercase opacity-50 font-display tracking-wide">{product.category}</p>
        <p className="font-mono text-sm mt-1" style={{ color: "var(--color-madder)" }}>
          ₹{product.price}
        </p>
      </div>
    </Link>
  );
}

export default ProductCard;