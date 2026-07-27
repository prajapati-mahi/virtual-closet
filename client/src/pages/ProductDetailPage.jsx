import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import useCartStore from "../store/cartStore";
import Navbar from "../components/Navbar";
import Garment3DViewer from "../components/Garment3DViewer";

function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [adding, setAdding] = useState(false);
  const [show3D, setShow3D] = useState(false);
  const addToCart = useCartStore((s) => s.addToCart);

  useEffect(() => {
    api.get(`/products/${id}`).then(({ data }) => {
      setProduct(data);
      setSelectedSize(data.sizes?.[0] || null);
    });
  }, [id]);

  const handleAddToCart = async () => {
    if (!selectedSize) return;
    setAdding(true);
    await addToCart(product._id, selectedSize, 1);
    setAdding(false);
  };

  const toggleWishlist = async () => {
    const { data } = await api.post(`/wishlist/${product._id}`);
    setIsWishlisted(data.isWishlisted);
  };

  if (!product) {
    return (
      <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh" }}>
        <Navbar />
        <p className="px-6 py-8 font-mono text-sm opacity-60">Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh", color: "var(--color-ink)" }}>
      <Navbar />
      <div className="px-6 py-8 max-w-5xl mx-auto grid md:grid-cols-2 gap-10">
        <div>
          <div className="tag-card aspect-[3/4] overflow-hidden">
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          </div>

          <button onClick={() => setShow3D(!show3D)} className="btn-secondary mt-3 text-xs">
  {show3D ? "Hide 3D preview" : "View in 3D"}
</button>

{show3D && (
  <div className="mt-3">
    <Garment3DViewer imageUrl={product.imageUrl} />
    <p className="text-xs opacity-50 mt-1 font-mono">Drag to rotate · scroll to zoom</p>
  </div>
)}

          {show3D && (
            <div className="mt-3">
              <Garment3DViewer imageUrl={product.imageUrl} />
              <p className="text-xs opacity-50 mt-1 font-mono">Drag to rotate · scroll to zoom</p>
            </div>
          )}
        </div>

        <div>
          <div className="flex items-start justify-between">
            <h1 className="font-display text-3xl">{product.name}</h1>
            <button onClick={toggleWishlist} className="text-2xl leading-none" style={{ color: "var(--color-madder)" }}>
              {isWishlisted ? "♥" : "♡"}
            </button>
          </div>
          <p className="text-xs uppercase opacity-50 font-display tracking-wide mt-1">
            {product.category} · {product.color}
          </p>
          <p className="font-mono text-xl mt-4" style={{ color: "var(--color-madder)" }}>
            ₹{product.price}
          </p>
          <p className="text-sm opacity-70 mt-4">{product.description}</p>

          <div className="mt-6 dashed-divider pt-4">
            <p className="text-xs uppercase opacity-50 font-display mb-2">Size</p>
            <div className="flex gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSize(s)}
                  className={selectedSize === s ? "btn-primary" : "btn-secondary"}
                  style={{ padding: "0.4rem 0.8rem", fontSize: "0.75rem" }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 mt-8">
            <button onClick={handleAddToCart} disabled={adding} className="btn-primary">
              {adding ? "Adding..." : "Add to Cart"}
            </button>
            <button onClick={() => navigate("/try-on", { state: { product } })} className="btn-secondary">
              Try It On
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailPage;