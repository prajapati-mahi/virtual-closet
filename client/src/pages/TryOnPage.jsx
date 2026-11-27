import { useEffect, useRef, useState, useCallback } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  Sparkles,
  Upload,
  Download,
  Eye,
  CheckCircle2,
  RefreshCw,
  Sliders,
  Share2,
  Layers,
  ArrowRight,
  ShieldCheck,
  Zap,
  TrendingUp,
  RotateCcw,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../components/Navbar";
import useAuthStore from "../store/authStore";
import api from "../api/axios";

// Curated Garments with high-quality fashion imagery
const CURATED_GARMENTS = [
  {
    _id: "garment-1",
    name: "Classic Oxford Linen Shirt",
    category: "top",
    color: "Sky Blue",
    brand: "AURA Studio",
    price: 1899,
    imageUrl: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop",
  },
  {
    _id: "garment-2",
    name: "Minimalist Biker Leather Jacket",
    category: "outerwear",
    color: "Midnight Black",
    brand: "Noir Atelier",
    price: 4999,
    imageUrl: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop",
  },
  {
    _id: "garment-3",
    name: "Silk Evening Cocktail Dress",
    category: "dress",
    color: "Crimson Red",
    brand: "Lumière",
    price: 3899,
    imageUrl: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&auto=format&fit=crop",
  },
  {
    _id: "garment-4",
    name: "Heavyweight Cotton Streetwear Tee",
    category: "top",
    color: "Vintage Cream",
    brand: "Kuro Studio",
    price: 1299,
    imageUrl: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop",
  },
  {
    _id: "garment-5",
    name: "Tailored Camel Overcoat",
    category: "outerwear",
    color: "Camel Tan",
    brand: "Sartorial",
    price: 6499,
    imageUrl: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&auto=format&fit=crop",
  },
  {
    _id: "garment-6",
    name: "Oversized Fleece Hoodie",
    category: "top",
    color: "Slate Grey",
    brand: "Aura Essentials",
    price: 2199,
    imageUrl: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=600&auto=format&fit=crop",
  },
];

// Sample Studio Models
const SAMPLE_MODELS = [
  {
    id: "model-1",
    name: "Elena (Full Body)",
    url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&auto=format&fit=crop",
  },
  {
    id: "model-2",
    name: "Alex (Standing)",
    url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop",
  },
  {
    id: "model-3",
    name: "Maya (Editorial)",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop",
  },
];

const AI_GENERATION_STEPS = [
  "Scanning body posture, silhouette & contours...",
  "Analyzing garment fabric weave & drape properties...",
  "Synthesizing generative neural inpainting & lighting...",
  "Applying realistic textile folds, tension & shadows...",
  "Finalizing photorealistic 4K render...",
];

function TryOnPage() {
  const location = useLocation();
  const initialProduct = location.state?.product || null;

  const [closetItems, setClosetItems] = useState(CURATED_GARMENTS);
  const [selectedProduct, setSelectedProduct] = useState(initialProduct || CURATED_GARMENTS[0]);
  const [personImage, setPersonImage] = useState(SAMPLE_MODELS[0].url);
  const [isCustomPerson, setIsCustomPerson] = useState(false);

  // Generative AI State
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [generatedResult, setGeneratedResult] = useState(null);
  const [error, setError] = useState("");

  // Interactive Comparison Slider (0 to 100)
  const [sliderPos, setSliderPos] = useState(50);
  const [viewMode, setViewMode] = useState("split"); // 'split', 'side-by-side', 'generated-only'

  const user = useAuthStore((s) => s.user);

  // Fetch wardrobe from closet and merge with curated items
  useEffect(() => {
    const fetchWardrobe = async () => {
      try {
        const { data } = await api.get("/closet");
        if (data && data.length > 0) {
          setClosetItems([...data, ...CURATED_GARMENTS]);
          if (!initialProduct) setSelectedProduct(data[0]);
        }
      } catch (err) {
        setClosetItems(CURATED_GARMENTS);
      }
    };
    fetchWardrobe();
  }, [initialProduct]);

  // Handle Custom Photo Upload
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setPersonImage(event.target.result);
      setIsCustomPerson(true);
      setGeneratedResult(null);
      setError("");
    };
    reader.readAsDataURL(file);
  };

  // Handle Model Selection
  const handleModelSelect = (url) => {
    setPersonImage(url);
    setIsCustomPerson(false);
    setGeneratedResult(null);
    setError("");
  };

  // Execute Generative AI Virtual Try-On
  const handleGenerateTryOn = async () => {
    if (!personImage || !selectedProduct) return;

    setIsGenerating(true);
    setError("");
    setCurrentStepIndex(0);

    // Progressive step animation
    const interval = setInterval(() => {
      setCurrentStepIndex((prev) => (prev < AI_GENERATION_STEPS.length - 1 ? prev + 1 : prev));
    }, 600);

    try {
      const { data } = await api.post("/try-on/generate", {
        personImage,
        garmentImage: selectedProduct.imageUrl,
        garmentName: selectedProduct.name,
        category: selectedProduct.category,
        userMeasurements: user?.measurements || null,
      });

      clearInterval(interval);
      setGeneratedResult(data);
    } catch (err) {
      clearInterval(interval);
      setError(err.response?.data?.message || "AI Try-On generation failed. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Download Output Image
  const handleDownload = () => {
    if (!generatedResult?.tryOnImageUrl) return;
    const link = document.createElement("a");
    link.download = `AURA_AI_TryOn_${selectedProduct?.name?.replace(/\s+/g, "_") || "look"}.jpg`;
    link.href = generatedResult.tryOnImageUrl;
    link.click();
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-400 font-mono">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generative AI Fashion Synthesis</span>
            </div>
            <h1 className="font-luxury text-3xl sm:text-4xl font-bold text-neutral-100 mt-1">
              Photorealistic AI Virtual Try-On
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              Neural diffusion seamlessly fits and drapes real garments onto your body with authentic lighting and cloth physics.
            </p>
          </div>

          {generatedResult && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setGeneratedResult(null)}
                className="btn-ghost text-xs py-2.5 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Try Another Look
              </button>
              <button onClick={handleDownload} className="btn-gold text-xs py-2.5 flex items-center gap-1.5">
                <Download className="w-4 h-4" />
                Download HD Photo
              </button>
            </div>
          )}
        </div>

        {/* Main Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Visual Try-On Canvas / Result Viewer */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative w-full min-h-[540px] max-h-[700px] flex items-center justify-center rounded-3xl bg-neutral-900/80 border border-neutral-800 shadow-2xl overflow-hidden p-3">
              {/* If AI is generating, show luxury cinematic loader */}
              {isGenerating ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 space-y-6 text-center">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full border-4 border-amber-400/20 border-t-amber-400 animate-spin" />
                    <Sparkles className="w-8 h-8 text-amber-400 absolute inset-0 m-auto animate-pulse" />
                  </div>
                  <div className="space-y-2 max-w-md">
                    <h3 className="font-luxury text-xl font-bold text-neutral-100">
                      Synthesizing Photorealistic Look
                    </h3>
                    <p className="text-xs text-amber-300 font-mono animate-fade-in">
                      {AI_GENERATION_STEPS[currentStepIndex]}
                    </p>
                    <div className="w-48 h-1.5 bg-neutral-800 rounded-full mx-auto overflow-hidden mt-3">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-amber-200 transition-all duration-500 rounded-full"
                        style={{ width: `${((currentStepIndex + 1) / AI_GENERATION_STEPS.length) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ) : generatedResult ? (
                /* Photorealistic AI Result with Before/After Split Slider */
                <div className="relative w-full h-full flex flex-col items-center justify-center select-none">
                  {viewMode === "split" ? (
                    <div className="relative max-h-[600px] w-auto overflow-hidden rounded-2xl border border-neutral-800 shadow-2xl">
                      {/* Generated Image (Base layer) */}
                      <img
                        src={generatedResult.tryOnImageUrl}
                        alt="AI Fitted Look"
                        className="max-h-[600px] w-auto block"
                      />

                      {/* Original Person Image (Clipped top layer) */}
                      <div
                        className="absolute inset-0 overflow-hidden"
                        style={{ width: `${sliderPos}%` }}
                      >
                        <img
                          src={personImage}
                          alt="Original Person"
                          className="max-h-[600px] max-w-none block"
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                        {/* Before Label */}
                        <div className="absolute top-4 left-4 px-2.5 py-1 rounded-full bg-neutral-950/80 backdrop-blur-md border border-neutral-800 text-[10px] uppercase font-mono tracking-wider text-neutral-300">
                          Original
                        </div>
                      </div>

                      {/* After Label */}
                      <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-amber-500/20 backdrop-blur-md border border-amber-500/40 text-[10px] uppercase font-mono tracking-wider text-amber-300 font-bold">
                        ✨ AI Fitted
                      </div>

                      {/* Interactive Divider Line */}
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-amber-400 shadow-lg cursor-ew-resize"
                        style={{ left: `${sliderPos}%` }}
                      >
                        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-amber-400 text-neutral-950 flex items-center justify-center font-bold text-xs shadow-xl border-2 border-neutral-900">
                          ⬌
                        </div>
                      </div>

                      {/* Invisible Slider Input for Dragging */}
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={sliderPos}
                        onChange={(e) => setSliderPos(Number(e.target.value))}
                        className="absolute inset-0 opacity-0 cursor-ew-resize w-full h-full z-20"
                      />
                    </div>
                  ) : viewMode === "side-by-side" ? (
                    <div className="grid grid-cols-2 gap-3 w-full p-2">
                      <div className="space-y-1 text-center">
                        <div className="rounded-2xl overflow-hidden border border-neutral-800 bg-neutral-950">
                          <img src={personImage} alt="Original" className="max-h-[460px] w-full object-cover" />
                        </div>
                        <span className="text-[11px] text-neutral-400 font-mono uppercase">Original Photo</span>
                      </div>
                      <div className="space-y-1 text-center">
                        <div className="rounded-2xl overflow-hidden border border-amber-500/40 bg-neutral-950 shadow-xl shadow-amber-500/10">
                          <img
                            src={generatedResult.tryOnImageUrl}
                            alt="AI Fitted"
                            className="max-h-[460px] w-full object-cover"
                          />
                        </div>
                        <span className="text-[11px] text-amber-300 font-mono uppercase font-bold">✨ AI Fitted</span>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl overflow-hidden border border-neutral-800 shadow-2xl">
                      <img
                        src={generatedResult.tryOnImageUrl}
                        alt="AI Fitted Look"
                        className="max-h-[600px] w-auto block"
                      />
                    </div>
                  )}
                </div>
              ) : (
                /* Initial Person Image Preview */
                <div className="relative max-h-[600px] w-auto overflow-hidden rounded-2xl border border-neutral-800">
                  <img src={personImage} alt="Person Preview" className="max-h-[580px] w-auto object-contain rounded-2xl" />
                  <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-neutral-950/80 backdrop-blur-md border border-neutral-800 text-[11px] text-neutral-300 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span>Photo Ready for AI Synthesis</span>
                  </div>
                </div>
              )}
            </div>

            {/* View Mode Switcher & Slider Tip (When result is ready) */}
            {generatedResult && (
              <div className="flex items-center justify-between p-3 rounded-2xl bg-neutral-900/60 border border-neutral-800 text-xs">
                <span className="text-neutral-400 text-[11px]">
                  {viewMode === "split" ? "👉 Drag the center slider left/right to compare before & after" : "Display View:"}
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => setViewMode("split")}
                    className={`px-3 py-1 rounded-lg text-xs transition-colors cursor-pointer ${
                      viewMode === "split" ? "bg-amber-400 text-neutral-950 font-bold" : "bg-neutral-950 text-neutral-300 hover:bg-neutral-800"
                    }`}
                  >
                    Split Slider
                  </button>
                  <button
                    onClick={() => setViewMode("side-by-side")}
                    className={`px-3 py-1 rounded-lg text-xs transition-colors cursor-pointer ${
                      viewMode === "side-by-side" ? "bg-amber-400 text-neutral-950 font-bold" : "bg-neutral-950 text-neutral-300 hover:bg-neutral-800"
                    }`}
                  >
                    Side-by-Side
                  </button>
                  <button
                    onClick={() => setViewMode("generated-only")}
                    className={`px-3 py-1 rounded-lg text-xs transition-colors cursor-pointer ${
                      viewMode === "generated-only" ? "bg-amber-400 text-neutral-950 font-bold" : "bg-neutral-950 text-neutral-300 hover:bg-neutral-800"
                    }`}
                  >
                    Fitted Look
                  </button>
                </div>
              </div>
            )}

            {/* Person Switcher Strip */}
            <div className="w-full flex items-center justify-between flex-wrap gap-2 p-3 rounded-2xl bg-neutral-900/50 border border-neutral-800 text-xs">
              <span className="text-neutral-400 text-[11px] font-medium">Your Photo / Model:</span>
              <div className="flex items-center gap-2 flex-wrap">
                <label className="px-3 py-1 rounded-lg bg-neutral-950 hover:bg-neutral-800 border border-amber-500/40 text-amber-300 cursor-pointer flex items-center gap-1.5 transition-colors">
                  <Upload className="w-3.5 h-3.5" /> Upload Your Photo
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                {SAMPLE_MODELS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => handleModelSelect(m.url)}
                    className={`px-3 py-1 rounded-lg border text-xs transition-all cursor-pointer ${
                      personImage === m.url
                        ? "bg-amber-400/10 border-amber-400/60 text-amber-300 font-semibold"
                        : "bg-neutral-950 hover:bg-neutral-800 border-neutral-800 text-neutral-300"
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Garment Selector & AI Generation Panel */}
          <div className="lg:col-span-5 space-y-6">
            {/* Active Garment Card */}
            <div className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                <h3 className="font-luxury text-base font-semibold text-neutral-200">Selected Garment to Try On</h3>
                <span className="text-[10px] uppercase font-mono px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300">
                  {selectedProduct?.category || "Top"}
                </span>
              </div>

              {selectedProduct && (
                <div className="flex items-center gap-4 bg-neutral-950/60 p-3.5 rounded-2xl border border-neutral-800/80">
                  <div className="w-20 h-20 rounded-xl bg-neutral-900 p-1.5 border border-neutral-800 flex items-center justify-center shrink-0">
                    <img
                      src={selectedProduct.imageUrl}
                      alt={selectedProduct.name}
                      className="max-h-full max-w-full object-contain rounded-lg"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <h4 className="font-medium text-sm text-neutral-100 truncate">{selectedProduct.name}</h4>
                    <p className="text-xs text-neutral-400">
                      {selectedProduct.color || "Neutral"} · {selectedProduct.brand || "AURA Studio"}
                    </p>
                    {selectedProduct.price && (
                      <p className="text-xs font-mono text-emerald-400 font-semibold">₹{selectedProduct.price}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Garment Selector Scroll */}
              <div>
                <p className="text-[11px] text-neutral-400 font-medium mb-2">Choose Clothing Piece:</p>
                <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                  {closetItems.map((item) => (
                    <button
                      key={item._id}
                      onClick={() => {
                        setSelectedProduct(item);
                        setGeneratedResult(null);
                      }}
                      className={`p-2 rounded-xl bg-neutral-950 border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                        selectedProduct?._id === item._id
                          ? "border-amber-400 ring-2 ring-amber-400/30 shadow-lg shadow-amber-500/20"
                          : "border-neutral-800 hover:border-neutral-700 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img src={item.imageUrl} alt={item.name} className="w-12 h-12 object-contain rounded-md" />
                      <span className="text-[10px] text-neutral-300 truncate w-full text-center">{item.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {error && <p className="text-xs text-red-400 font-medium py-1">{error}</p>}

              {/* PRIMARY ACTION: GENERATE AI TRY-ON */}
              <button
                onClick={handleGenerateTryOn}
                disabled={isGenerating || !personImage || !selectedProduct}
                className="w-full btn-gold py-3.5 text-sm font-bold rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-xl shadow-amber-500/20 disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-neutral-950" />
                    Synthesizing Realistic Try-On...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Photorealistic AI Try-On
                  </>
                )}
              </button>
            </div>

            {/* Stylist AI Breakdown & Metrics (Rendered after generation) */}
            {generatedResult?.metrics && (
              <div className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-4 shadow-xl">
                <div className="flex items-center gap-2 pb-2 border-b border-neutral-800">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <h3 className="font-luxury text-base font-semibold text-neutral-200">AI Stylist Analysis</h3>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800">
                    <span className="text-[10px] font-mono text-neutral-400 uppercase">Fit Accuracy</span>
                    <p className="text-xl font-luxury font-bold text-emerald-400 mt-0.5">
                      {generatedResult.metrics.fitScore}
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800">
                    <span className="text-[10px] font-mono text-neutral-400 uppercase">Color Harmony</span>
                    <p className="text-xl font-luxury font-bold text-amber-400 mt-0.5">
                      {generatedResult.metrics.colorHarmony}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <p className="text-neutral-400 font-medium">Drape & Silhouette:</p>
                  <p className="text-neutral-300 leading-relaxed bg-neutral-950/60 p-3 rounded-xl border border-neutral-800/80">
                    {generatedResult.metrics.drapeAnalysis}
                  </p>
                </div>

                <div className="space-y-1.5 text-xs">
                  <p className="text-neutral-400 font-medium">Stylist Recommendation:</p>
                  <p className="text-neutral-300 leading-relaxed bg-neutral-950/60 p-3 rounded-xl border border-neutral-800/80">
                    {generatedResult.metrics.recommendedStyling}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default TryOnPage;