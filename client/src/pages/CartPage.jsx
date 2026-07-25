import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import useCartStore from "../store/cartStore";
import Navbar from "../components/Navbar";

function CartPage() {
  const { items, subtotal, fetchCart, updateQuantity, removeItem } = useCartStore();
  const [checkingOut, setCheckingOut] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      const { data } = await api.post("/orders");
      navigate(`/order-confirmation/${data._id}`);
    } catch (err) {
      alert(err.response?.data?.message || "Checkout failed");
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <Navbar />
      <div className="px-6 py-8 max-w-3xl mx-auto">
        <h1 className="text-2xl font-semibold mb-6">Your Cart</h1>

        {items.length === 0 ? (
          <p className="text-neutral-500 text-sm">Your cart is empty.</p>
        ) : (
          <>
            <div className="flex flex-col gap-4">
              {items.map((item) => (
                <div
                  key={`${item.product._id}-${item.size}`}
                  className="flex gap-4 bg-neutral-900 border border-neutral-800 rounded-xl p-3"
                >
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className="w-20 h-24 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{item.product.name}</p>
                    <p className="text-neutral-500 text-xs">Size: {item.size}</p>
                    <p className="text-sm mt-1">₹{item.product.price}</p>

                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => updateQuantity(item.product._id, item.size, item.quantity - 1)}
                        className="w-6 h-6 border border-neutral-700 rounded text-sm"
                      >
                        −
                      </button>
                      <span className="text-sm w-4 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product._id, item.size, item.quantity + 1)}
                        className="w-6 h-6 border border-neutral-700 rounded text-sm"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeItem(item.product._id, item.size)}
                        className="text-xs text-neutral-500 underline ml-3"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between mt-6 border-t border-neutral-800 pt-4">
              <p className="text-lg font-semibold">Subtotal: ₹{subtotal}</p>
              <button
                onClick={handleCheckout}
                disabled={checkingOut}
                className="bg-neutral-100 text-neutral-950 rounded-lg px-6 py-2.5 text-sm font-medium disabled:opacity-50"
              >
                {checkingOut ? "Placing order..." : "Checkout"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default CartPage;