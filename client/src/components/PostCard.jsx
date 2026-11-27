import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, MessageCircle, Share2, Sparkles, Trash2, Send, Camera } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/axios";

function PostCard({ post, onLikeToggle, onDelete, isOwner }) {
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState(post.comments || []);
  const [newComment, setNewComment] = useState("");
  const [commenting, setCommenting] = useState(false);

  const handleLike = async () => {
    try {
      const { data } = await api.post(`/posts/${post._id}/like`);
      onLikeToggle(post._id, data.isLiked, data.likeCount);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setCommenting(true);
    try {
      const { data } = await api.post(`/posts/${post._id}/comments`, { text: newComment });
      setComments(data.comments || []);
      setNewComment("");
    } catch (err) {
      alert("Failed to add comment");
    } finally {
      setCommenting(false);
    }
  };

  return (
    <div className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-4 shadow-xl hover:border-neutral-700 transition-all">
      {/* Post Author Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {post.owner?.avatarUrl ? (
            <img
              src={post.owner.avatarUrl}
              alt={post.owner.name}
              className="w-10 h-10 rounded-full object-cover border border-amber-500/40"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-neutral-800 text-amber-400 font-bold text-sm flex items-center justify-center border border-neutral-700">
              {post.owner?.name?.[0]?.toUpperCase() || "U"}
            </div>
          )}
          <div>
            <Link
              to={`/social/${post.owner?._id}`}
              className="text-sm font-semibold text-neutral-100 hover:text-amber-300 transition-colors"
            >
              {post.owner?.name || "Fashion Creator"}
            </Link>
            <p className="text-[10px] text-neutral-500 font-mono">
              {new Date(post.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>

        {isOwner && (
          <button
            onClick={() => onDelete(post._id)}
            className="p-1.5 text-neutral-500 hover:text-red-400 rounded-lg hover:bg-neutral-800 transition-colors"
            title="Delete post"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Garments Visual Mosaic */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-2 rounded-2xl bg-neutral-950 border border-neutral-800/80">
        {post.items?.map((item, idx) => (
          <div
            key={idx}
            className="aspect-square p-2 rounded-xl bg-neutral-900/60 flex flex-col items-center justify-between group relative overflow-hidden"
          >
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-full h-full object-contain group-hover:scale-105 transition-transform"
            />
            <span className="text-[10px] font-medium text-neutral-300 truncate w-full text-center mt-1">
              {item.name}
            </span>
          </div>
        ))}
      </div>

      {/* Caption & Style Note */}
      {post.caption && (
        <p className="text-sm text-neutral-200 leading-relaxed font-sans-lux">{post.caption}</p>
      )}

      {post.styleNote && (
        <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/80 text-xs text-neutral-400 italic">
          "{post.styleNote}"
        </div>
      )}

      {/* Engagement Strip */}
      <div className="pt-3 border-t border-neutral-800 flex items-center justify-between text-xs">
        <div className="flex items-center gap-4">
          <button
            onClick={handleLike}
            className="flex items-center gap-1.5 text-neutral-300 hover:text-rose-400 transition-colors cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 ${
                post.isLiked ? "fill-rose-500 text-rose-500" : "text-neutral-400"
              }`}
            />
            <span className="font-mono">{post.likeCount || 0}</span>
          </button>

          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1.5 text-neutral-300 hover:text-amber-300 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 text-neutral-400" />
            <span className="font-mono">{comments.length}</span>
          </button>
        </div>

        {post.items?.[0] && (
          <Link
            to="/try-on"
            state={{ product: post.items[0] }}
            className="btn-ghost text-[11px] py-1 px-3 rounded-lg flex items-center gap-1.5"
          >
            <Camera className="w-3 h-3 text-amber-400" />
            Try-On Garments
          </Link>
        )}
      </div>

      {/* Comments Drawer */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="pt-3 border-t border-neutral-800 space-y-3"
          >
            {/* Comments List */}
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {comments.length === 0 ? (
                <p className="text-[11px] text-neutral-500">No comments yet. Start the conversation!</p>
              ) : (
                comments.map((c, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-neutral-950 text-xs space-y-0.5">
                    <span className="font-semibold text-neutral-200">{c.user?.name || "Stylist"}:</span>{" "}
                    <span className="text-neutral-300">{c.text}</span>
                  </div>
                ))
              )}
            </div>

            {/* Add Comment Input */}
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 px-3 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-amber-500/50"
              />
              <button
                type="submit"
                disabled={commenting || !newComment.trim()}
                className="btn-gold text-[11px] px-3 py-1.5 rounded-xl"
              >
                <Send className="w-3 h-3" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default PostCard;