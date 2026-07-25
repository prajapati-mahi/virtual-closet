import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import useCartStore from "../store/cartStore";
import Navbar from "../components/Navbar";

function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [adding, setAdding] = useState(false);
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

  const drawOverlay = async () => {
  const canvas = canvasRef.current;
  const img = imgRef.current;
  if (!canvas || !img || !landmarksRef.current || !product) return;

  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  if (product.category !== "top") {
    setStatus("Try-on preview currently supports tops only — this is shown as reference");
    return; // still shows the person's photo, just no overlay for now
  }

  // ...rest of the placement + drawing logic as above
};

  if (!product) {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100">
        <Navbar />
        <p className="px-6 py-8">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <Navbar />
      <div className="px-6 py-8 max-w-5xl mx-auto grid md:grid-cols-2 gap-10">
        <div className="aspect-[3/4] bg-neutral-900 rounded-xl overflow-hidden border border-neutral-800">
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
        </div>

        <div>
          <div className="flex items-start justify-between">
            <h1 className="text-2xl font-semibold">{product.name}</h1>
            <button onClick={toggleWishlist} className="text-2xl leading-none">
              {isWishlisted ? "♥" : "♡"}
            </button>
          </div>
          <p className="text-neutral-400 text-sm mt-1 capitalize">{product.category} · {product.color}</p>
          <p className="text-xl font-semibold mt-4">₹{product.price}</p>
          <p className="text-neutral-400 text-sm mt-4">{product.description}</p>

          <div className="mt-6">
            <p className="text-sm text-neutral-400 mb-2">Size</p>
            <div className="flex gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSize(s)}
                  className={`px-3 py-1.5 rounded-lg text-sm border ${
                    selectedSize === s
                      ? "bg-neutral-100 text-neutral-950 border-neutral-100"
                      : "border-neutral-700 text-neutral-300"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 mt-8">
            <button
              onClick={handleAddToCart}
              disabled={adding}
              className="bg-neutral-100 text-neutral-950 rounded-lg px-5 py-2.5 text-sm font-medium disabled:opacity-50"
            >
              {adding ? "Adding..." : "Add to Cart"}
            </button>
            <button
              onClick={() => navigate("/try-on", { state: { product } })}
              className="border border-neutral-700 rounded-lg px-5 py-2.5 text-sm font-medium"
            >
              Try It On
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailPage;