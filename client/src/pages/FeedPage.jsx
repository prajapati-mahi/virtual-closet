import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Compass, Flame, Plus, Sparkles, Users, Camera, Search } from "lucide-react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import PostCard from "../components/PostCard";
import useAuthStore from "../store/authStore";

function FeedPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedType, setFeedType] = useState("explore"); // 'explore' or 'following'
  const user = useAuthStore((s) => s.user);

  const loadFeed = async (type = feedType) => {
    setLoading(true);
    try {
      const { data } = await api.get("/posts/feed", { params: { filterType: type } });
      setPosts(data || []);
    } catch (err) {
      console.error("Failed to load feed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeed(feedType);
  }, [feedType]);

  const handleLikeToggle = (postId, isLiked, likeCount) => {
    setPosts((prev) => prev.map((p) => (p._id === postId ? { ...p, isLiked, likeCount } : p)));
  };

  const handleDelete = async (postId) => {
    await api.delete(`/posts/${postId}`);
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-400 font-mono">
              <Compass className="w-3.5 h-3.5" />
              <span>Fashion Inspiration & Community</span>
            </div>
            <h1 className="font-luxury text-3xl font-bold text-neutral-100 mt-1">
              Social Fashion Feed
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/find-people" className="btn-ghost text-xs py-2">
              <Users className="w-4 h-4 text-purple-400" />
              Find Creators
            </Link>
            <Link to="/outfit-generator" className="btn-gold text-xs py-2">
              <Plus className="w-4 h-4" />
              Share Outfit
            </Link>
          </div>
        </div>

        {/* Feed Type Switcher */}
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setFeedType("explore")}
              className={`text-sm font-luxury font-semibold pb-1 transition-colors cursor-pointer ${
                feedType === "explore"
                  ? "text-amber-400 border-b-2 border-amber-400"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              Explore Trends
            </button>
            <button
              onClick={() => setFeedType("following")}
              className={`text-sm font-luxury font-semibold pb-1 transition-colors cursor-pointer ${
                feedType === "following"
                  ? "text-amber-400 border-b-2 border-amber-400"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              Following
            </button>
          </div>

          <Link
            to="/challenges"
            className="flex items-center gap-1.5 text-xs text-amber-400 hover:underline"
          >
            <Flame className="w-4 h-4 text-orange-400" />
            Style Challenges Leaderboard →
          </Link>
        </div>

        {/* Posts Stream */}
        {loading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-64 rounded-3xl skeleton border border-neutral-800/40" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 rounded-3xl bg-neutral-900/30 border border-neutral-800/60 p-8 space-y-4 max-w-md mx-auto">
            <Compass className="w-12 h-12 text-neutral-600 mx-auto" />
            <h3 className="text-base font-luxury font-semibold text-neutral-200">No Outfits in this Stream</h3>
            <p className="text-xs text-neutral-400">
              {feedType === "following"
                ? "You are not following any stylists yet. Discover top creators from Explore!"
                : "Be the first to share an outfit look from the Outfit Generator!"}
            </p>
            <Link to="/outfit-generator" className="btn-gold text-xs px-5 py-2.5 mx-auto inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Generate & Post Look
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onLikeToggle={handleLikeToggle}
                onDelete={handleDelete}
                isOwner={post.owner?._id === user?._id}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default FeedPage;