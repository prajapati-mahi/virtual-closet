import { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import api from "../api/axios";
import Navbar from "../components/Navbar";

function FollowListPage() {
  const { userId } = useParams();
  const location = useLocation();
  const type = location.pathname.endsWith("/followers") ? "followers" : "following";
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get(`/social/${type}/${userId}`).then(({ data }) => setUsers(data));
  }, [userId, type]);

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh", color: "var(--color-ink)" }}>
      <Navbar />
      <div className="px-6 py-8 max-w-md mx-auto">
        <h1 className="font-display text-2xl mb-6 capitalize">{type}</h1>
        {users.length === 0 ? (
          <p className="font-mono text-sm opacity-60">No one here yet.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {users.map((u) => (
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
        )}
      </div>
    </div>
  );
}

export default FollowListPage;