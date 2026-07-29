import { Link } from "react-router-dom";
import api from "../api/axios";

function PostCard({ post, onLikeToggle, onDelete, isOwner }) {
  const handleLike = async () => {
    const { data } = await api.post(`/posts/${post._id}/like`);
    onLikeToggle(post._id, data.isLiked, data.likeCount);
  };

  return (
    <div className="tag-card p-4">
      <div className="flex items-center gap-2 mb-3">
        {post.owner.avatarUrl ? (
          <img src={post.owner.avatarUrl} alt={post.owner.name} className="w-8 h-8 rounded-full object-cover" />
        ) : (
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center font-display text-xs"
            style={{ backgroundColor: "var(--color-indigo)", color: "var(--color-card)" }}
          >
            {post.owner.name?.[0]?.toUpperCase()}
          </div>
        )}
        <Link to={`/social/${post.owner._id}`} className="text-sm font-medium">
          {post.owner.name}
        </Link>
        <span className="text-xs opacity-40 font-mono ml-auto">
          {new Date(post.createdAt).toLocaleDateString()}
        </span>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {post.items.map((item, i) => (
          <div key={i} className="w-24 shrink-0" style={{ backgroundColor: "var(--color-muslin)" }}>
            <img src={item.imageUrl} alt={item.name} className="w-24 h-28 object-contain" />
          </div>
        ))}
      </div>

      {post.caption && <p className="text-sm mt-2">{post.caption}</p>}
      {post.styleNote && <p className="text-xs opacity-50 mt-1 italic">{post.styleNote}</p>}

      <div className="flex items-center gap-4 mt-3 dashed-divider pt-3">
        <button onClick={handleLike} className="text-sm flex items-center gap-1" style={{ color: post.isLiked ? "var(--color-madder)" : "var(--color-ink)" }}>
          {post.isLiked ? "♥" : "♡"} <span className="font-mono text-xs">{post.likeCount}</span>
        </button>
        {isOwner && (
          <button onClick={() => onDelete(post._id)} className="text-xs underline opacity-40 ml-auto">
            Delete
          </button>
        )}
      </div>
    </div>
  );
}

export default PostCard;