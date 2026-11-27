import { Link } from "react-router-dom";
import {
  Sparkles,
  Camera,
  Layers,
  Shirt,
  Calendar,
  Compass,
  ShoppingBag,
  Activity,
  ArrowRight,
  Sun,
  ShieldCheck,
  TrendingUp,
  Zap,
} from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";

function LandingPage() {
  const features = [
    {
      title: "AI Closet Preprocessing",
      desc: "Instant background removal, automatic category, color, fabric, and sleeve detection without manual tagging.",
      icon: Shirt,
      link: "/my-closet",
      badge: "Module 2",
    },
    {
      title: "AI Virtual Try-On",
      desc: "Real MediaPipe pose landmark alignment and torso warping to visualize garments on your body photo.",
      icon: Camera,
      link: "/try-on",
      badge: "Module 7",
    },
    {
      title: "3D Parametric Avatar",
      desc: "WebGL 3D mannequin scaled directly to your biometric measurements with lighting and pose presets.",
      icon: Layers,
      link: "/avatar-3d",
      badge: "Module 8",
    },
    {
      title: "AI Outfit Recommendations",
      desc: "Synthesizes 5 ranked looks combining color wheel harmony, real-time weather, and wear history.",
      icon: Sparkles,
      link: "/outfit-generator",
      badge: "Module 4",
    },
    {
      title: "Body Measurement System",
      desc: "Computer vision biometric extraction for shoulder width, chest, waist, hips, and inseam.",
      icon: Activity,
      link: "/body-measurements",
      badge: "Module 6",
    },
    {
      title: "Calendar & Travel Packing",
      desc: "Day-by-day outfit scheduling with repeat prevention and destination climate packing lists.",
      icon: Calendar,
      link: "/calendar-packing",
      badge: "Module 11",
    },
    {
      title: "Fashion E-Commerce Catalog",
      desc: "Browse 44K+ curated fashion silhouettes with predictive AI size recommendations.",
      icon: ShoppingBag,
      link: "/shop",
      badge: "Module 9",
    },
    {
      title: "Social Fashion Community",
      desc: "Discover trending looks, participate in style challenges, and share daily OOTD inspirations.",
      icon: Compass,
      link: "/feed",
      badge: "Module 12",
    },
  ];

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col selection:bg-amber-400 selection:text-black">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-28 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-neutral-900/40 via-neutral-950 to-neutral-950 border-b border-neutral-800/80">
        {/* Glow ambient backdrops */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-amber-500/10 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-[400px] h-[300px] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto text-center space-y-8 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-neutral-900/80 border border-amber-500/30 text-amber-300 text-xs font-mono shadow-xl">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Next-Gen AI Wardrobe & Fashion Intelligence Platform</span>
          </div>

          <h1 className="font-luxury text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-neutral-100 max-w-5xl mx-auto leading-[1.15]">
            Your Wardrobe, <br />
            <span className="text-gold-gradient">Intelligently Elevated</span>
          </h1>

          <p className="text-sm sm:text-base text-neutral-400 max-w-2xl mx-auto leading-relaxed font-sans-lux">
            Virtual Closet combines biometric body measurements, pose-aligned virtual try-on, climate-aware outfit ranking, and 3D parametric avatars into a unified luxury experience.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link to="/my-closet" className="btn-gold text-sm px-8 py-4 rounded-xl shadow-2xl">
              <Shirt className="w-4 h-4" />
              Open My Smart Closet
            </Link>
            <Link to="/try-on" className="btn-ghost text-sm px-8 py-4 rounded-xl hover:border-amber-400">
              <Camera className="w-4 h-4 text-amber-400" />
              Launch Virtual Try-On
            </Link>
          </div>
        </div>
      </section>

      {/* 12 Core Modules Grid */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-12">
        <div className="text-center space-y-2">
          <span className="text-xs uppercase tracking-widest text-amber-400 font-mono">
            Platform Capabilities
          </span>
          <h2 className="font-luxury text-3xl sm:text-4xl font-bold text-neutral-100">
            Engineered For Modern Style
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-xl mx-auto">
            Explore 12 integrated modules powering personal wardrobe management, size prediction, and virtual styling.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <Link
                key={feat.title}
                to={feat.link}
                className="group p-6 rounded-3xl bg-neutral-900/60 border border-neutral-800/80 hover:border-amber-500/40 transition-all duration-300 flex flex-col justify-between hover:shadow-2xl hover:shadow-black/70 hover:-translate-y-1"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-center text-amber-400 group-hover:scale-110 group-hover:border-amber-500/40 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-neutral-950 border border-neutral-800 text-neutral-400">
                      {feat.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-luxury text-base font-bold text-neutral-100 group-hover:text-amber-300 transition-colors">
                      {feat.title}
                    </h3>
                    <p className="text-xs text-neutral-400 mt-2 leading-relaxed font-sans-lux">
                      {feat.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-6 mt-4 border-t border-neutral-800/60 flex items-center justify-between text-xs font-semibold text-amber-400 group-hover:text-amber-300">
                  <span>Launch Experience</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-neutral-800/80 py-12 px-4 sm:px-6 lg:px-8 bg-neutral-950 text-neutral-400 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="font-luxury font-semibold text-neutral-200">AURA VIRTUAL CLOSET</span>
            <span className="text-neutral-600">· Production Ready</span>
          </div>
          <p className="text-neutral-500 font-mono">
            Full Stack AI Fashion Intelligence Platform © {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
