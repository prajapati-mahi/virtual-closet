import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import Navbar from "../components/Navbar";

function OrderConfirmationPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data));
  }, [id]);

  if (!order) return null;

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh", color: "var(--color-ink)" }}>
      <Navbar />
      <div className="px-6 py-12 max-w-xl mx-auto text-center">
        <p className="text-3xl mb-2" style={{ color: "var(--color-indigo)" }}>✓</p>
        <h1 className="font-display text-2xl">Order placed</h1>
        <p className="text-sm opacity-60 font-mono mt-1">Order #{order._id.slice(-8)}</p>

        <div className="tag-card text-left p-4 mt-6">
          {order.items.map((item, i) => (
            <div key={i} className="flex justify-between text-sm py-1.5">
              <span>{item.name} ({item.size}) × {item.quantity}</span>
              <span className="font-mono">₹{item.price * item.quantity}</span>
            </div>
          ))}
          <div className="flex justify-between font-medium pt-2 mt-2 dashed-divider">
            <span className="font-display">Total</span>
            <span className="font-mono">₹{order.total}</span>
          </div>
        </div>

        <Link to="/" className="inline-block mt-6 text-sm underline opacity-60">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}

export default OrderConfirmationPage;