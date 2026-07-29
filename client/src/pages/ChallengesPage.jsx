import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Navbar from "../components/Navbar";

function ChallengesPage() {
  const [challenges, setChallenges] = useState([]);

  useEffect(() => {
    api.get("/challenges").then(({ data }) => setChallenges(data));
  }, []);

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh", color: "var(--color-ink)" }}>
      <Navbar />
      <div className="px-6 py-8 max-w-4xl mx-auto">
        <h1 className="font-display text-3xl mb-6">Style Challenges</h1>

        {challenges.length === 0 ? (
          <p className="font-mono text-sm opacity-60">No challenges yet — check back soon.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {challenges.map((c) => (
              <Link key={c._id} to={`/challenges/${c._id}`} className="tag-card p-4 block">
                {c.theme && (
                  <p className="text-xs uppercase font-display tracking-wide" style={{ color: "var(--color-madder)" }}>
                    {c.theme}
                  </p>
                )}
                <h2 className="font-display text-xl mt-1">{c.title}</h2>
                <p className="text-sm opacity-60 mt-1">{c.description}</p>
                <p className="text-xs opacity-40 font-mono mt-3 dashed-divider pt-2">
                  {c.entryCount} {c.entryCount === 1 ? "entry" : "entries"}
                  {c.endsAt && ` · ends ${new Date(c.endsAt).toLocaleDateString()}`}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ChallengesPage;