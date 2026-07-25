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
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <Navbar />
      <div className="px-6 py-12 max-w-xl mx-auto text-center">
        <p className="text-3xl mb-2">✓</p>
        <h1 className="text-2xl font-semibold">Order placed</h1>
        <p className="text-neutral-400 text-sm mt-1">Order #{order._id.slice(-8)}</p>

        <div className="text-left bg-neutral-900 border border-neutral-800 rounded-xl p-4 mt-6">
          {order.items.map((item, i) => (
            <div key={i} className="flex justify-between text-sm py-1.5">
              <span>{item.name} ({item.size}) × {item.quantity}</span>
              <span>₹{item.price * item.quantity}</span>
            </div>
          ))}
          <div className="flex justify-between font-semibold pt-2 mt-2 border-t border-neutral-800">
            <span>Total</span>
            <span>₹{order.total}</span>
          </div>
        </div>

        <Link to="/" className="inline-block mt-6 text-sm underline text-neutral-400">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}

export default OrderConfirmationPage;