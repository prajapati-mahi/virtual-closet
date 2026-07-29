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
    const { data } = await api.post("/payments/create-order");

    const options = {
      key: data.keyId,
      amount: data.amount,
      currency: data.currency,
      name: "Virtual Closet",
      description: "Order Payment",
      order_id: data.razorpayOrderId,
      handler: async (response) => {
        try {
          const verifyRes = await api.post("/payments/verify", {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          navigate(`/order-confirmation/${verifyRes.data._id}`);
        } catch (err) {
          alert("Payment verification failed. Please contact support if money was deducted.");
        } finally {
          setCheckingOut(false);
        }
      },
      modal: {
        ondismiss: () => setCheckingOut(false), // handles the user closing the modal without paying
      },
      theme: { color: "#2B3A67" }, // matches your design system's indigo
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  } catch (err) {
    alert(err.response?.data?.message || "Could not start payment");
    setCheckingOut(false);
  }
};

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh", color: "var(--color-ink)" }}>
      <Navbar />
      <div className="px-6 py-8 max-w-3xl mx-auto">
        <h1 className="font-display text-3xl mb-6">Your Cart</h1>

        {items.length === 0 ? (
          <p className="font-mono text-sm opacity-60">Your cart is empty.</p>
        ) : (
          <>
            <div className="flex flex-col gap-4">
              {items.map((item) => (
                <div key={`${item.product._id}-${item.size}`} className="tag-card p-3 flex gap-4">
                  <img src={item.product.imageUrl} alt={item.product.name} className="w-20 h-24 object-cover rounded" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.product.name}</p>
                    <p className="text-xs opacity-50 font-mono">Size: {item.size}</p>
                    <p className="text-sm font-mono mt-1" style={{ color: "var(--color-madder)" }}>
                      ₹{item.product.price}
                    </p>

                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => updateQuantity(item.product._id, item.size, item.quantity - 1)}
                        className="btn-secondary"
                        style={{ width: "1.6rem", height: "1.6rem", padding: 0, fontSize: "0.8rem" }}
                      >
                        −
                      </button>
                      <span className="text-sm font-mono w-4 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product._id, item.size, item.quantity + 1)}
                        className="btn-secondary"
                        style={{ width: "1.6rem", height: "1.6rem", padding: 0, fontSize: "0.8rem" }}
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeItem(item.product._id, item.size)}
                        className="text-xs underline opacity-50 ml-3"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between mt-6 dashed-divider pt-4">
              <p className="font-display text-xl">
                Subtotal: <span className="font-mono">₹{subtotal}</span>
              </p>
              <button onClick={handleCheckout} disabled={checkingOut} className="btn-primary">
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