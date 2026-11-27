import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shirt,
  Sparkles,
  ShoppingBag,
  Heart,
  Calendar,
  Layers,
  User,
  LogOut,
  Menu,
  X,
  Compass,
  BarChart3,
  Flame,
  Camera,
  Activity,
} from "lucide-react";
import useAuthStore from "../store/authStore";
import useCartStore from "../store/cartStore";
import WeatherWidget from "./WeatherWidget";
import NotificationBell from "./NotificationBell";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { fetchCart, itemCount } = useCartStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { name: "My Closet", path: "/my-closet", icon: Shirt },
    { name: "Try-On", path: "/try-on", icon: Camera },
    { name: "3D Avatar", path: "/avatar-3d", icon: Layers },
    { name: "AI Outfits", path: "/outfit-generator", icon: Sparkles },
    { name: "Calendar & Pack", path: "/calendar-packing", icon: Calendar },
    { name: "Shop", path: "/shop", icon: ShoppingBag },
    { name: "Feed", path: "/feed", icon: Compass },
    { name: "Analytics", path: "/analytics", icon: BarChart3 },
  ];

  return (
    <header className="sticky top-0 z-50 bg-neutral-950/80 backdrop-blur-xl border-b border-neutral-800/70 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-amber-500/20 via-emerald-500/30 to-purple-500/20 border border-amber-500/40 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
            <Sparkles className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <span className="font-luxury text-lg tracking-widest font-semibold text-neutral-100 group-hover:text-amber-300 transition-colors">
              AURA
            </span>
            <span className="hidden sm:inline-block text-[10px] tracking-wider uppercase ml-2 text-neutral-400 font-mono">
              Virtual Closet
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`relative px-3 py-2 rounded-lg text-xs tracking-wider uppercase font-medium transition-all duration-200 flex items-center gap-1.5 ${
                  isActive
                    ? "text-amber-400 bg-amber-500/10 font-semibold"
                    : "text-neutral-400 hover:text-neutral-100 hover:bg-neutral-900"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-amber-400" : "text-neutral-500"}`} />
                {link.name}
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute bottom-0 left-2 right-2 h-0.5 bg-amber-400 rounded-full"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Icons & Profile */}
        <div className="flex items-center gap-3 sm:gap-4">
          <WeatherWidget />
          <NotificationBell />

          {/* Wishlist Link */}
          <Link
            to="/wishlist"
            className="p-2 text-neutral-400 hover:text-neutral-100 hover:bg-neutral-900 rounded-lg transition-colors hidden sm:flex items-center"
            title="Wishlist"
          >
            <Heart className="w-4 h-4" />
          </Link>

          {/* Cart Icon */}
          <Link
            to="/cart"
            className="relative p-2 text-neutral-300 hover:text-neutral-100 hover:bg-neutral-900 rounded-lg transition-colors flex items-center"
            title="Shopping Bag"
          >
            <ShoppingBag className="w-4 h-4" />
            {itemCount() > 0 && (
              <span className="absolute -top-1 -right-1 bg-amber-500 text-neutral-950 font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                {itemCount()}
              </span>
            )}
          </Link>

          {/* User Profile / Auth */}
          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-neutral-800">
              <Link
                to="/profile"
                className="flex items-center gap-2 group p-1 rounded-lg hover:bg-neutral-900 transition-colors"
                title="Your Styling Profile"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-7 h-7 rounded-full object-cover border border-amber-500/40 group-hover:border-amber-400"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center text-xs font-semibold text-amber-400">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                )}
                <span className="hidden xl:inline-block text-xs font-medium text-neutral-300 group-hover:text-amber-300 max-w-[100px] truncate">
                  {user.name?.split(" ")[0]}
                </span>
              </Link>

              <button
                onClick={logout}
                className="p-2 text-neutral-400 hover:text-red-400 hover:bg-neutral-900 rounded-lg transition-colors"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="btn-gold text-xs px-4 py-2"
            >
              Sign In
            </Link>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-neutral-400 hover:text-neutral-100 lg:hidden rounded-lg hover:bg-neutral-900"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-neutral-950/95 border-b border-neutral-800 px-4 pt-3 pb-6 space-y-1"
          >
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive
                      ? "text-amber-400 bg-amber-500/10 font-semibold"
                      : "text-neutral-300 hover:text-neutral-100 hover:bg-neutral-900"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-amber-400" : "text-neutral-400"}`} />
                  {link.name}
                </Link>
              );
            })}

            <div className="pt-3 mt-3 border-t border-neutral-800/80 flex flex-col gap-2">
              <Link
                to="/body-measurements"
                className="flex items-center gap-3 px-3 py-2 text-sm text-neutral-300 hover:text-neutral-100"
              >
                <Activity className="w-4 h-4 text-emerald-400" />
                Body Measurements
              </Link>
              <Link
                to="/stylist"
                className="flex items-center gap-3 px-3 py-2 text-sm text-neutral-300 hover:text-neutral-100"
              >
                <Sparkles className="w-4 h-4 text-purple-400" />
                AI Stylist Chat
              </Link>
              <Link
                to="/challenges"
                className="flex items-center gap-3 px-3 py-2 text-sm text-neutral-300 hover:text-neutral-100"
              >
                <Flame className="w-4 h-4 text-orange-400" />
                Style Challenges
              </Link>
              <Link
                to="/profile"
                className="flex items-center gap-3 px-3 py-2 text-sm text-neutral-300 hover:text-neutral-100"
              >
                <User className="w-4 h-4 text-blue-400" />
                Styling Profile
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Navbar;