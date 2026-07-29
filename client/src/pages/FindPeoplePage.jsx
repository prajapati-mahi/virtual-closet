import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Navbar from "../components/Navbar";

function FindPeoplePage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (query.trim().length < 2) return;
    const { data } = await api.get("/social/search", { params: { q: query } });
    setResults(data);
    setSearched(true);
  };

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh", color: "var(--color-ink)" }}>
      <Navbar />
      <div className="px-6 py-8 max-w-md mx-auto">
        <h1 className="font-display text-2xl mb-6">Find People</h1>

        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name..."
            className="input-field flex-1"
          />
          <button type="submit" className="btn-primary">Search</button>
        </form>

        {searched && results.length === 0 && (
          <p className="font-mono text-sm opacity-60">No users found.</p>
        )}

        <div className="flex flex-col gap-2">
          {results.map((u) => (
            <Link key={u._id} to={`/social/${u._id}`} className="tag-card p-3 flex items-center gap-3">
              {u.avatarUrl ? (
                <img src={u.avatarUrl} alt={u.name} className="w-9 h-9 rounded-full object-cover" />
              ) : (
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center font-display text-sm"
                  style={{ backgroundColor: "var(--color-indigo)", color: "var(--color-card)" }}
                >
                  {u.name?.[0]?.toUpperCase()}
                </div>
              )}
              <p className="text-sm">{u.name}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default FindPeoplePage;