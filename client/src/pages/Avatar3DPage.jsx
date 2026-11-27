import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Layers,
  Sparkles,
  Sliders,
  Sun,
  Palette,
  Activity,
  Shirt,
  Rotate3d,
} from "lucide-react";
import Navbar from "../components/Navbar";
import BodyMannequin3D from "../components/BodyMannequin3D";
import useAuthStore from "../store/authStore";
import api from "../api/axios";

const POSES = ["A-Pose", "T-Pose", "Runway Walk", "Casual Stance", "Cross-Arm"];
const LIGHTING_PRESETS = ["Studio White", "Sunset Warm", "Emerald Glow", "Cyberpunk Purple"];
const SKIN_TONES = [
  { name: "Fair", hex: "#F3E0D2" },
  { name: "Beige / Warm", hex: "#D8C7B5" },
  { name: "Olive / Tan", hex: "#C59B76" },
  { name: "Deep Amber", hex: "#8D5838" },
  { name: "Rich Ebony", hex: "#4A2C1B" },
  { name: "Obsidian Gold", hex: "#D4AF37" },
];

function Avatar3DPage() {
  const { user } = useAuthStore();
  const [measurements, setMeasurements] = useState({
    heightCm: user?.heightCm || 175,
    shoulderWidthCm: 44,
    chestCircumferenceCm: 98,
    waistCircumferenceCm: 82,
    hipCircumferenceCm: 100,
    inseamLengthCm: 78,
  });

  const [gender, setGender] = useState(user?.gender || "unisex");
  const [pose, setPose] = useState("A-Pose");
  const [lighting, setLighting] = useState("Studio White");
  const [skinColor, setSkinColor] = useState("#D8C7B5");
  const [closetItems, setClosetItems] = useState([]);
  const [selectedGarment, setSelectedGarment] = useState(null);

  useEffect(() => {
    const fetchWardrobeAndMeasurements = async () => {
      try {
        const [measRes, closetRes] = await Promise.all([
          api.get("/measurements/latest"),
          api.get("/closet"),
        ]);

        if (measRes.data) {
          setMeasurements({
            heightCm: measRes.data.heightCm || 175,
            shoulderWidthCm: measRes.data.shoulderWidthCm || 44,
            chestCircumferenceCm: measRes.data.chestCircumferenceCm || 98,
            waistCircumferenceCm: measRes.data.waistCircumferenceCm || 82,
            hipCircumferenceCm: measRes.data.hipCircumferenceCm || 100,
            inseamLengthCm: measRes.data.inseamLengthCm || 78,
          });
        }

        setClosetItems(closetRes.data || []);
        if (closetRes.data?.length > 0) {
          setSelectedGarment(closetRes.data[0]);
        }
      } catch (err) {
        console.warn("Could not load measurements:", err);
      }
    };
    fetchWardrobeAndMeasurements();
  }, []);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-purple-400 font-mono">
              <Layers className="w-3.5 h-3.5" />
              <span>Three.js & WebGL Parametric Synthesis</span>
            </div>
            <h1 className="font-luxury text-3xl sm:text-4xl font-bold text-neutral-100 mt-1">
              3D Parametric Avatar Studio
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              Interactive 3D mannequin scaled directly to your biometric measurements with real-time lighting & poses.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/body-measurements" className="btn-ghost text-xs py-2.5">
              <Activity className="w-4 h-4 text-emerald-400" />
              Recalibrate Dimensions
            </Link>
          </div>
        </div>

        {/* 3D Canvas & Control Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* 3D Canvas Viewport */}
          <div className="lg:col-span-8 flex flex-col space-y-4">
            <BodyMannequin3D
              measurements={measurements}
              gender={gender}
              skinColor={skinColor}
              lighting={lighting}
              pose={pose}
              garmentImageUrl={selectedGarment?.imageUrl}
              category={selectedGarment?.category}
            />

            {/* Garment Switching Carousel */}
            <div className="p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-300 flex items-center gap-1.5">
                  <Shirt className="w-3.5 h-3.5 text-amber-400" />
                  Wear Garment on 3D Avatar
                </span>
                <button
                  onClick={() => setSelectedGarment(null)}
                  className="text-[11px] text-neutral-400 hover:text-amber-300"
                >
                  Clear Garment
                </button>
              </div>

              <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                {closetItems.map((item) => (
                  <button
                    key={item._id}
                    onClick={() => setSelectedGarment(item)}
                    className={`px-3 py-2 rounded-xl bg-neutral-950 border flex items-center gap-2 shrink-0 transition-all cursor-pointer ${
                      selectedGarment?._id === item._id
                        ? "border-amber-400 bg-amber-500/10 text-amber-300 shadow-md"
                        : "border-neutral-800 text-neutral-400 hover:text-neutral-200"
                    }`}
                  >
                    <img src={item.imageUrl} alt={item.name} className="w-8 h-8 object-contain" />
                    <span className="text-xs font-medium truncate max-w-[100px]">{item.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Controls Panel */}
          <div className="lg:col-span-4 space-y-5">
            {/* Pose Presets */}
            <div className="p-5 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-3">
              <h3 className="font-luxury text-sm font-semibold text-neutral-200 flex items-center gap-2">
                <Rotate3d className="w-4 h-4 text-amber-400" />
                Mannequin Pose Presets
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {POSES.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPose(p)}
                    className={`py-2 px-3 rounded-xl text-xs font-medium transition-all ${
                      pose === p
                        ? "bg-amber-400 text-neutral-950 font-semibold shadow-md shadow-amber-500/20"
                        : "bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-neutral-200"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Studio Lighting Presets */}
            <div className="p-5 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-3">
              <h3 className="font-luxury text-sm font-semibold text-neutral-200 flex items-center gap-2">
                <Sun className="w-4 h-4 text-emerald-400" />
                Studio Lighting Environments
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {LIGHTING_PRESETS.map((light) => (
                  <button
                    key={light}
                    onClick={() => setLighting(light)}
                    className={`py-2 px-3 rounded-xl text-xs font-medium transition-all ${
                      lighting === light
                        ? "bg-emerald-500 text-neutral-950 font-semibold shadow-md shadow-emerald-500/20"
                        : "bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-neutral-200"
                    }`}
                  >
                    {light}
                  </button>
                ))}
              </div>
            </div>

            {/* Skin Tone & Material Finish */}
            <div className="p-5 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-3">
              <h3 className="font-luxury text-sm font-semibold text-neutral-200 flex items-center gap-2">
                <Palette className="w-4 h-4 text-purple-400" />
                Mannequin Tone & Morphology
              </h3>

              <div className="flex gap-2 flex-wrap">
                {SKIN_TONES.map((tone) => (
                  <button
                    key={tone.name}
                    onClick={() => setSkinColor(tone.hex)}
                    className={`w-8 h-8 rounded-full border-2 transition-all cursor-pointer ${
                      skinColor === tone.hex ? "border-amber-400 scale-110 shadow-lg" : "border-neutral-700 hover:scale-105"
                    }`}
                    style={{ backgroundColor: tone.hex }}
                    title={tone.name}
                  />
                ))}
              </div>

              <div className="pt-2">
                <label className="text-xs text-neutral-400 block mb-1">Morphology</label>
                <div className="grid grid-cols-3 gap-2">
                  {["unisex", "women", "men"].map((g) => (
                    <button
                      key={g}
                      onClick={() => setGender(g)}
                      className={`py-1.5 rounded-lg text-xs uppercase font-mono ${
                        gender === g
                          ? "bg-purple-500/20 text-purple-300 border border-purple-500/40"
                          : "bg-neutral-950 border border-neutral-800 text-neutral-400"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Avatar3DPage;
