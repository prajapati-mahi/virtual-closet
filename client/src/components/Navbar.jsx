import { Link } from "react-router-dom";
import { useEffect } from "react";
import useAuthStore from "../store/authStore";
import useCartStore from "../store/cartStore";
import WeatherWidget from "./WeatherWidget";
import NotificationBell from "./NotificationBell";

function Navbar() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { fetchCart, itemCount } = useCartStore();

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  return (
    <nav
      className="sticky top-0 z-40"
      style={{ backgroundColor: "var(--color-muslin)", borderBottom: "1px dashed var(--color-stitch)" }}
    >
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="font-display text-xl" style={{ color: "var(--color-ink)" }}>
          VIRTUAL CLOSET
        </Link>

        <div className="flex items-center gap-5 text-sm" style={{ color: "var(--color-ink)" }}>
          <Link to="/" className="hover:opacity-60">Shop</Link>
          <Link to="/my-closet" className="hover:opacity-60">My Closet</Link>
          <Link to="/outfit-generator" className="hover:opacity-60">Outfits</Link>
          <Link to="/stylist" className="hover:opacity-60">Stylist</Link>
          <Link to="/analytics" className="hover:opacity-60">Analytics</Link>
          <Link to="/wishlist" className="hover:opacity-60">Wishlist</Link>
          <Link to="/challenges" className="hover:opacity-60">Challenges</Link>
          <Link to="/cart" className="hover:opacity-60 relative">
            Cart
            {itemCount() > 0 && (
              <span
                className="absolute -top-2 -right-3 text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-mono"
                style={{ backgroundColor: "var(--color-madder)", color: "var(--color-card)" }}
              >
                {itemCount()}
              </span>
            )}
          </Link>

          <WeatherWidget />
          <NotificationBell />
          <Link to="/profile" className="hover:opacity-60">Profile</Link>
          <Link to="/find-people" className="hover:opacity-60">Find People</Link>
          <Link to={`/social/${user?._id}`} className="opacity-50 font-mono text-xs hover:opacity-80">{user?.name}</Link>
          <Link to="/feed" className="hover:opacity-60">Feed</Link>
          <span className="opacity-50 font-mono text-xs">{user?.name}</span>
          <button onClick={logout} className="hover:opacity-60">Log out</button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;