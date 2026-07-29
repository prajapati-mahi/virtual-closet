import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

const CATEGORIES = ["top", "bottom", "outerwear", "footwear", "accessory"];
const SIZES_ALL = ["XS", "S", "M", "L", "XL", "XXL"];

function AdminDashboardPage() {
  const [tab, setTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [challenges, setChallenges] = useState([]);

  const [form, setForm] = useState({
    name: "", description: "", price: "", category: "top", gender: "unisex", color: "", sizes: ["M", "L"], stock: 20,
  });
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");

  const [challengeForm, setChallengeForm] = useState({ title: "", description: "", theme: "", endsAt: "" });

  const loadProducts = () => api.get("/products", { params: { limit: 100 } }).then(({ data }) => setProducts(data.products));
  const loadOrders = () => api.get("/orders/admin/all").then(({ data }) => setOrders(data));
  const loadUsers = () => api.get("/auth/admin/users").then(({ data }) => setUsers(data));
  const loadChallenges = () => api.get("/challenges").then(({ data }) => setChallenges(data));

  useEffect(() => {
    if (tab === "products") loadProducts();
    if (tab === "orders") loadOrders();
    if (tab === "users") loadUsers();
    if (tab === "challenges") loadChallenges();
  }, [tab]);

  const toggleSize = (s) => {
    setForm((f) => ({
      ...f,
      sizes: f.sizes.includes(s) ? f.sizes.filter((x) => x !== s) : [...f.sizes, s],
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    if (!file) return setError("Image required");

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (key === "sizes") value.forEach((s) => formData.append("sizes", s));
      else formData.append(key, value);
    });
    formData.append("image", file);

    try {
      await api.post("/products", formData, { headers: { "Content-Type": "multipart/form-data" } });
      setForm({ name: "", description: "", price: "", category: "top", gender: "unisex", color: "", sizes: ["M", "L"], stock: 20 });
      setFile(null);
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create product");
    }
  };

  const handleDeleteProduct = async (id) => {
    await api.delete(`/products/${id}`);
    loadProducts();
  };

  const handleCreateChallenge = async (e) => {
    e.preventDefault();
    await api.post("/challenges", challengeForm);
    setChallengeForm({ title: "", description: "", theme: "", endsAt: "" });
    loadChallenges();
  };

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh" }}>
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 py-8">
        <h1 className="font-display text-3xl mb-6">Admin Dashboard</h1>

        <div className="flex gap-2 mb-6 dashed-divider pt-4">
          {["products", "orders", "users", "challenges"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={t === tab ? "btn-primary" : "btn-secondary"}
              style={{ textTransform: "capitalize" }}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "products" && (
          <div className="grid md:grid-cols-3 gap-6">
            <form onSubmit={handleCreate} className="tag-card p-4 flex flex-col gap-2 md:col-span-1">
              <p className="font-display text-sm mb-1">Add Product</p>
              <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="text-xs" />
              <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
              <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
              <input placeholder="Price" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input placeholder="Color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="input-field" />
              <div className="flex flex-wrap gap-1">
                {SIZES_ALL.map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => toggleSize(s)}
                    className={form.sizes.includes(s) ? "btn-primary" : "btn-secondary"}
                    style={{ padding: "0.25rem 0.5rem", fontSize: "0.7rem" }}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <input placeholder="Stock" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-field" />
              {error && <p className="text-xs" style={{ color: "var(--color-madder)" }}>{error}</p>}
              <button type="submit" className="btn-primary mt-1">Create</button>
            </form>

            <div className="md:col-span-2 flex flex-col gap-2">
              {products.map((p) => (
                <div key={p._id} className="tag-card p-3 flex items-center gap-3">
                  <img src={p.imageUrl} alt={p.name} className="w-12 h-12 object-cover rounded" />
                  <div className="flex-1">
                    <p className="text-sm">{p.name}</p>
                    <p className="text-xs opacity-50 font-mono">₹{p.price} · stock: {p.stock}</p>
                  </div>
                  <button onClick={() => handleDeleteProduct(p._id)} className="text-xs underline opacity-60">Delete</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "orders" && (
          <div className="flex flex-col gap-2">
            {orders.map((o) => (
              <div key={o._id} className="tag-card p-3">
                <div className="flex justify-between text-sm">
                  <span>{o.owner?.name} ({o.owner?.email})</span>
                  <span className="font-mono">₹{o.total}</span>
                </div>
                <p className="text-xs opacity-50 mt-1">{o.items.length} item(s) · {new Date(o.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "users" && (
          <div className="flex flex-col gap-2">
            {users.map((u) => (
              <div key={u._id} className="tag-card p-3 flex justify-between text-sm">
                <span>{u.name} ({u.email})</span>
                <span className="text-xs uppercase opacity-50 font-display">{u.role}</span>
              </div>
            ))}
          </div>
        )}

        {tab === "challenges" && (
          <div className="grid md:grid-cols-3 gap-6">
            <form onSubmit={handleCreateChallenge} className="tag-card p-4 flex flex-col gap-2 md:col-span-1">
              <p className="font-display text-sm mb-1">New Challenge</p>
              <input placeholder="Title" value={challengeForm.title} onChange={(e) => setChallengeForm({ ...challengeForm, title: e.target.value })} className="input-field" />
              <input placeholder="Theme (e.g. Monsoon)" value={challengeForm.theme} onChange={(e) => setChallengeForm({ ...challengeForm, theme: e.target.value })} className="input-field" />
              <textarea placeholder="Description" value={challengeForm.description} onChange={(e) => setChallengeForm({ ...challengeForm, description: e.target.value })} className="input-field" />
              <input type="date" value={challengeForm.endsAt} onChange={(e) => setChallengeForm({ ...challengeForm, endsAt: e.target.value })} className="input-field" />
              <button type="submit" className="btn-primary mt-1">Create</button>
            </form>

            <div className="md:col-span-2 flex flex-col gap-2">
              {challenges.map((c) => (
                <div key={c._id} className="tag-card p-3">
                  <p className="text-sm font-medium">{c.title}</p>
                  <p className="text-xs opacity-50 font-mono">{c.entryCount} entries</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboardPage;