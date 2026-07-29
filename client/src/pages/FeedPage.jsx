import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import PostCard from "../components/PostCard";
import useAuthStore from "../store/authStore";

function FeedPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = useAuthStore((s) => s.user);

  const loadFeed = () => {
    setLoading(true);
    api.get("/posts/feed").then(({ data }) => {
      setPosts(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadFeed();
  }, []);

  const handleLikeToggle = (postId, isLiked, likeCount) => {
    setPosts((prev) => prev.map((p) => (p._id === postId ? { ...p, isLiked, likeCount } : p)));
  };

  const handleDelete = async (postId) => {
    await api.delete(`/posts/${postId}`);
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh", color: "var(--color-ink)" }}>
      <Navbar />
      <div className="px-6 py-8 max-w-xl mx-auto">
        <h1 className="font-display text-3xl mb-6">Feed</h1>

        {loading ? (
          <p className="font-mono text-sm opacity-60">Loading...</p>
        ) : posts.length === 0 ? (
          <div className="tag-card p-6 text-center">
            <p className="text-sm opacity-70">
              Nothing here yet. Follow people from <span className="font-medium">Find People</span>, or share
              an outfit from the <span className="font-medium">Outfit Generator</span> to get started.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onLikeToggle={handleLikeToggle}
                onDelete={handleDelete}
                isOwner={post.owner._id === user?._id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default FeedPage;