import { useEffect, useState } from "react";
import api from "../api/axios";
import UploadItemForm from "../components/UploadItemForm";
import useAuthStore from "../store/authStore";
import { Link } from "react-router-dom";

function ClosetPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const fetchItems = async () => {
    setLoading(true);
    const { data } = await api.get("/closet");
    setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleDelete = async (id) => {
    await api.delete(`/closet/${id}`);
    setItems((prev) => prev.filter((i) => i._id !== id));
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 px-6 py-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
  <div>
    <h1 className="text-2xl font-semibold">Your Closet</h1>
    <p className="text-neutral-400 text-sm">Welcome, {user?.name}</p>
  </div>
  <div className="flex items-center gap-4">
    <Link to="/try-on" className="text-sm bg-neutral-100 text-neutral-950 px-3 py-1.5 rounded-lg font-medium">
      Try It On
    </Link>
    <button onClick={logout} className="text-sm underline text-neutral-400">
      Log out
    </button>
  </div>
</div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1">
          <UploadItemForm onUploaded={(item) => setItems((prev) => [item, ...prev])} />
        </div>

        <div className="md:col-span-3">
          {loading ? (
            <p className="text-neutral-500 text-sm">Loading closet...</p>
          ) : items.length === 0 ? (
            <p className="text-neutral-500 text-sm">No items yet — add your first one.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {items.map((item) => (
                <div key={item._id} className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden group relative">
                  <img src={item.imageUrl} alt={item.name} className="w-full h-40 object-cover" />
                  <div className="p-2">
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    <p className="text-xs text-neutral-500 capitalize">{item.category}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="absolute top-2 right-2 bg-neutral-950/80 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ClosetPage;