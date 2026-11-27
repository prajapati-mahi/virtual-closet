import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Star,
  Heart,
  Camera,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
  Check,
  Layers,
  ChevronRight,
  MessageSquare,
} from "lucide-react";
import { motion } from "framer-motion";
import api from "../api/axios";
import useCartStore from "../store/cartStore";
import Navbar from "../components/Navbar";
import Garment3DViewer from "../components/Garment3DViewer";
import ProductCard from "../components/ProductCard";

function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedSize, setSelectedSize] = useState("M");
  const [fitPreference, setFitPreference] = useState("regular");
  const [sizePrediction, setSizePrediction] = useState(null);
  const [loadingSize, setLoadingSize] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addedNotice, setAddedNotice] = useState(false);
  const [show3D, setShow3D] = useState(false);

  // New Review Form
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const addToCart = useCartStore((s) => s.addToCart);

  useEffect(() => {
    fetchProductDetails();
    fetchSizeRecommendation();
  }, [id, fitPreference]);

  const fetchProductDetails = async () => {
    try {
      const [prodRes, revRes] = await Promise.all([
        api.get(`/products/${id}`),
        api.get(`/products/${id}/reviews`),
      ]);
      setProduct(prodRes.data.product || prodRes.data);
      setRelated(prodRes.data.related || []);
      setReviews(revRes.data || []);
      if (prodRes.data.product?.sizes?.length > 0) {
        setSelectedSize(prodRes.data.product.sizes[0]);
      }
    } catch (err) {
      console.error("Failed to load product details:", err);
    }
  };

  const fetchSizeRecommendation = async () => {
    setLoadingSize(true);
    try {
      const { data } = await api.post("/measurements/size-recommendation", {
        productId: id,
        fitPreference,
      });
      setSizePrediction(data);
      if (data?.recommendedSize) {
        setSelectedSize(data.recommendedSize);
      }
    } catch (err) {
      console.warn("Size recommendation fetch:", err.message);
    } finally {
      setLoadingSize(false);
    }
  };

  const handleAddToCart = async () => {
    if (!selectedSize) return;
    setAdding(true);
    await addToCart(product._id, selectedSize, 1);
    setAdding(false);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 3000);
  };

  const toggleWishlist = async () => {
    try {
      if (isWishlisted) {
        await api.delete(`/wishlist/${product._id}`);
        setIsWishlisted(false);
      } else {
        await api.post("/wishlist", { productId: product._id });
        setIsWishlisted(true);
      }
    } catch (err) {
      setIsWishlisted(!isWishlisted);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/products/${id}/reviews`, {
        rating,
        comment: reviewComment,
      });
      setReviews((prev) => [data, ...prev]);
      setReviewComment("");
    } catch (err) {
      alert("Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs text-neutral-400 font-mono">
          <Link to="/" className="hover:text-amber-300">Shop</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="capitalize">{product.category}</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-neutral-200 truncate max-w-xs">{product.name}</span>
        </div>

        {/* Product Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Product Media Gallery & 3D Toggle */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[3/4] rounded-3xl bg-neutral-900 border border-neutral-800 overflow-hidden shadow-2xl flex items-center justify-center">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover"
              />

              <button
                onClick={toggleWishlist}
                className="absolute top-4 right-4 p-3 rounded-full bg-neutral-950/80 backdrop-blur-md border border-neutral-700 hover:border-rose-400 text-neutral-300 hover:text-rose-400 transition-colors cursor-pointer"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
              </button>
            </div>

            {/* 3D Garment Viewer Button */}
            <div className="space-y-3">
              <button
                onClick={() => setShow3D(!show3D)}
                className="btn-ghost w-full py-2.5 text-xs font-semibold rounded-xl"
              >
                <Layers className="w-4 h-4 text-purple-400" />
                {show3D ? "Hide Interactive 3D Orbit" : "Launch Interactive 3D Model"}
              </button>

              {show3D && (
                <div className="rounded-2xl overflow-hidden border border-neutral-800 bg-neutral-900/60 p-2">
                  <Garment3DViewer imageUrl={product.imageUrl} />
                </div>
              )}
            </div>
          </div>

          {/* Right: Product Details, AI Size Prediction & Cart Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-mono tracking-widest text-amber-400 font-bold">
                  {product.brand || "Aura Studio"}
                </span>
                <div className="flex items-center gap-1.5 text-amber-400 text-xs font-semibold">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{product.rating || "4.9"} ({product.numReviews || reviews.length} Reviews)</span>
                </div>
              </div>

              <h1 className="font-luxury text-2xl sm:text-3xl font-bold text-neutral-100 mt-1">
                {product.name}
              </h1>

              <div className="flex items-baseline gap-3 mt-3">
                <span className="font-luxury text-3xl font-bold text-neutral-100">
                  ₹{product.price?.toLocaleString()}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-sm text-neutral-500 line-through">
                    ₹{product.originalPrice?.toLocaleString()}
                  </span>
                )}
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                  Ready to Dispatch
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-sans-lux">
              {product.description}
            </p>

            {/* AI Size Recommendation Card (Module 10) */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-950/20 via-neutral-900 to-neutral-900 border border-amber-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <h3 className="font-luxury text-sm font-semibold text-neutral-100">AI Size Recommendation</h3>
                </div>
                {sizePrediction && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-500/30 font-bold">
                    {sizePrediction.confidence}% Match
                  </span>
                )}
              </div>

              {/* Fit Preference Pills */}
              <div className="flex items-center gap-2 text-xs">
                <span className="text-neutral-400 text-[11px]">Fit Style:</span>
                {["tight", "regular", "oversized"].map((fit) => (
                  <button
                    key={fit}
                    onClick={() => setFitPreference(fit)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] uppercase font-mono transition-colors ${
                      fitPreference === fit
                        ? "bg-amber-400 text-neutral-950 font-bold"
                        : "bg-neutral-950 text-neutral-400 hover:text-neutral-200 border border-neutral-800"
                    }`}
                  >
                    {fit}
                  </button>
                ))}
              </div>

              {sizePrediction && (
                <p className="text-xs text-neutral-300 leading-relaxed font-sans-lux bg-neutral-950/60 p-3 rounded-xl border border-neutral-800/80">
                  {sizePrediction.explanation}
                </p>
              )}
            </div>

            {/* Sizes Selector */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-neutral-300 font-medium">Select Size:</span>
                <Link to="/body-measurements" className="text-amber-400 hover:underline">
                  Update Measurements
                </Link>
              </div>

              <div className="flex gap-2 flex-wrap">
                {(product.sizes || ["XS", "S", "M", "L", "XL", "XXL"]).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold font-mono transition-all cursor-pointer ${
                      selectedSize === s
                        ? "bg-amber-400 text-neutral-950 shadow-lg shadow-amber-500/20 font-bold"
                        : "bg-neutral-900 border border-neutral-800 text-neutral-300 hover:border-neutral-700"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={handleAddToCart}
                disabled={adding}
                className="flex-1 btn-gold py-3.5 text-xs font-bold rounded-xl cursor-pointer disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" />
                {adding ? "Adding..." : addedNotice ? "Added to Cart ✓" : `Add to Bag · ₹${product.price?.toLocaleString()}`}
              </button>

              <button
                onClick={() => navigate("/try-on", { state: { product } })}
                className="btn-ghost py-3.5 px-6 text-xs font-bold rounded-xl hover:border-amber-400 hover:text-amber-300"
              >
                <Camera className="w-4 h-4 text-amber-400" />
                Virtual Try-On
              </button>
            </div>

            {/* Value Props Strip */}
            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-neutral-800/80 text-[11px] text-neutral-400">
              <div className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Express Delivery</span>
              </div>
              <div className="flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>30-Day Easy Returns</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span>Guaranteed Authentic</span>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <section className="p-8 rounded-3xl bg-neutral-900/60 border border-neutral-800 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
            <div>
              <h3 className="font-luxury text-xl font-bold text-neutral-100">Customer Verified Reviews</h3>
              <p className="text-xs text-neutral-400 mt-0.5">Real feedback on silhouette, fabric, and sizing accuracy.</p>
            </div>
          </div>

          {/* Add Review Form */}
          <form onSubmit={handleReviewSubmit} className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-3">
            <span className="text-xs font-semibold text-neutral-200">Share Your Experience</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-400">Rating:</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    type="button"
                    key={num}
                    onClick={() => setRating(num)}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        num <= rating ? "fill-amber-400 text-amber-400" : "text-neutral-700"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              placeholder="How does this garment fit and feel? Share fabric quality, draping, and sizing..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              rows={2}
              required
              className="w-full p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-amber-500/50"
            />

            <button
              type="submit"
              disabled={submittingReview || !reviewComment.trim()}
              className="btn-gold text-xs px-4 py-2 rounded-lg cursor-pointer disabled:opacity-50"
            >
              {submittingReview ? "Submitting..." : "Post Review"}
            </button>
          </form>

          {/* Reviews List */}
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-xs text-neutral-500 text-center py-6">
                Be the first to review this garment!
              </p>
            ) : (
              reviews.map((r) => (
                <div key={r._id} className="p-4 rounded-2xl bg-neutral-950/70 border border-neutral-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-neutral-800 text-amber-400 font-bold text-xs flex items-center justify-center">
                        {r.user?.name?.charAt(0) || "U"}
                      </div>
                      <span className="text-xs font-semibold text-neutral-200">{r.user?.name || "Verified Buyer"}</span>
                    </div>
                    <div className="flex gap-0.5">
                      {[...Array(r.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed pt-1 font-sans-lux">{r.comment}</p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="space-y-6">
            <h3 className="font-luxury text-xl font-bold text-neutral-100">Complete The Look</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {related.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default ProductDetailPage;