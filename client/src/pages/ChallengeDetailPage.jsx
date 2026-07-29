import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import PostCard from "../components/PostCard";
import useAuthStore from "../store/authStore";

function ChallengeDetailPage() {
  const { id } = useParams();
  const [challenge, setChallenge] = useState(null);
  const [entries, setEntries] = useState([]);
  const [closetItems, setClosetItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [caption, setCaption] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const user = useAuthStore((s) => s.user);

  const load = () => {
    api.get(`/challenges/${id}`).then(({ data }) => {
      setChallenge(data.challenge);
      setEntries(data.entries);
    });
  };

  useEffect(() => {
    load();
    api.get("/closet").then(({ data }) => setClosetItems(data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const toggleItem = (item) => {
    setSelectedItems((prev) =>
      prev.some((i) => i._id === item._id) ? prev.filter((i) => i._id !== item._id) : [...prev, item]
    );
  };

  const handleSubmit = async () => {
    if (selectedItems.length === 0) return;
    setSubmitting(true);
    try {
      await api.post("/posts", {
        items: selectedItems.map((i) => ({ name: i.name, imageUrl: i.imageUrl, category: i.category })),
        caption,
        challengeId: id,
      });
      setSelectedItems([]);
      setCaption("");
      setShowForm(false);
      load();
    } catch (err) {
      alert("Failed to submit entry");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLikeToggle = (postId, isLiked, likeCount) => {
    setEntries((prev) =>
      prev
        .map((e) => (e._id === postId ? { ...e, isLiked, likeCount } : e))
        .sort((a, b) => b.likeCount - a.likeCount)
    );
  };

  const handleDelete = async (postId) => {
    await api.delete(`/posts/${postId}`);
    setEntries((prev) => prev.filter((e) => e._id !== postId));
  };

  if (!challenge) return null;

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh", color: "var(--color-ink)" }}>
      <Navbar />
      <div className="px-6 py-8 max-w-xl mx-auto">
        <div className="tag-card p-5 mb-6">
          {challenge.theme && (
            <p className="text-xs uppercase font-display tracking-wide" style={{ color: "var(--color-madder)" }}>
              {challenge.theme}
            </p>
          )}
          <h1 className="font-display text-2xl mt-1">{challenge.title}</h1>
          <p className="text-sm opacity-70 mt-2">{challenge.description}</p>

          <button onClick={() => setShowForm(!showForm)} className="btn-primary mt-4 text-xs">
            {showForm ? "Cancel" : "Submit an Entry"}
          </button>

          {showForm && (
            <div className="dashed-divider pt-4 mt-4">
              <p className="text-xs uppercase opacity-50 font-display mb-2">Pick items from My Closet</p>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {closetItems.map((item) => (
                  <button
                    key={item._id}
                    onClick={() => toggleItem(item)}
                    className="w-16 shrink-0"
                    style={{
                      border: selectedItems.some((i) => i._id === item._id)
                        ? "2px solid var(--color-indigo)"
                        : "1px solid var(--color-stitch)",
                      borderRadius: 3,
                    }}
                  >
                    <img src={item.imageUrl} alt={item.name} className="w-full h-20 object-contain" style={{ backgroundColor: "var(--color-muslin)" }} />
                  </button>
                ))}
              </div>
              <input
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Add a caption (optional)"
                className="input-field w-full mt-3"
              />
              <button onClick={handleSubmit} disabled={submitting || selectedItems.length === 0} className="btn-primary text-xs mt-3">
                {submitting ? "Submitting..." : `Submit (${selectedItems.length} item${selectedItems.length === 1 ? "" : "s"})`}
              </button>
            </div>
          )}
        </div>

        <h2 className="font-display text-lg mb-3">Entries</h2>
        {entries.length === 0 ? (
          <p className="font-mono text-sm opacity-60">No entries yet — be the first.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {entries.map((entry) => (
              <PostCard
                key={entry._id}
                post={entry}
                onLikeToggle={handleLikeToggle}
                onDelete={handleDelete}
                isOwner={entry.owner._id === user?._id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ChallengeDetailPage;