import { Link } from "react-router-dom";
import { useEffect } from "react";
import useAuthStore from "../store/authStore";
import useCartStore from "../store/cartStore";
import WeatherWidget from "./WeatherWidget";

// inside the nav's right-side flex container, e.g. right before the Shop link:


function Navbar() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { fetchCart, itemCount } = useCartStore();

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  return (
    <nav className="border-b border-neutral-800 bg-neutral-950 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
        <Link to="/" className="font-semibold text-lg tracking-tight">
          Virtual Closet
        </Link>

        <div className="flex items-center gap-5 text-sm text-neutral-300">
          <WeatherWidget />
          <Link to="/" className="hover:text-white">Shop</Link>

          <Link to="/wishlist" className="hover:text-white">Wishlist</Link>
          <Link to="/cart" className="hover:text-white relative">
            Cart
            {itemCount() > 0 && (
              <span className="absolute -top-2 -right-3 bg-neutral-100 text-neutral-950 text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-medium">
                {itemCount()}
              </span>
            )}
          </Link>
          <span className="text-neutral-500">{user?.name}</span>
          <button onClick={logout} className="hover:text-white">Log out</button>
          <Link to="/profile" className="hover:text-white">Profile</Link>
          <Link to="/my-closet" className="hover:text-white">My Closet</Link>
          <Link to="/outfit-generator" className="hover:text-white">Outfits</Link>
          <Link to="/stylist" className="hover:text-white">Stylist</Link>
          <Link to="/analytics" className="hover:text-white">Analytics</Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;