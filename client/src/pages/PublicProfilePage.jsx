import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import Navbar from "../components/Navbar";

function PublicProfilePage() {
  const { userId } = useParams();
  const [profile, setProfile] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadProfile = () => {
    api.get(`/social/profile/${userId}`).then(({ data }) => setProfile(data));
  };

  useEffect(() => {
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const toggleFollow = async () => {
    setBusy(true);
    const { data } = await api.post(`/social/follow/${userId}`);
    setProfile((p) => ({
      ...p,
      isFollowing: data.isFollowing,
      followerCount: p.followerCount + (data.isFollowing ? 1 : -1),
    }));
    setBusy(false);
  };

  const [posts, setPosts] = useState([]);

// inside the same useEffect that loads the profile, or a new one:
useEffect(() => {
  api.get(`/posts/user/${userId}`).then(({ data }) => setPosts(data));
}, [userId]);

  if (!profile) {
    return (
      <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh" }}>
        <Navbar />
        <p className="px-6 py-8 font-mono text-sm opacity-60">Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh", color: "var(--color-ink)" }}>
      <Navbar />
      <div className="px-6 py-8 max-w-lg mx-auto">
        <div className="tag-card p-6 text-center">
          {profile.avatarUrl ? (
            <img src={profile.avatarUrl} alt={profile.name} className="w-20 h-20 rounded-full mx-auto object-cover" />
          ) : (
            <div
              className="w-20 h-20 rounded-full mx-auto flex items-center justify-center font-display text-2xl"
              style={{ backgroundColor: "var(--color-indigo)", color: "var(--color-card)" }}
            >
              {profile.name?.[0]?.toUpperCase()}
            </div>
          )}

          <h1 className="font-display text-2xl mt-3">{profile.name}</h1>
          <p className="text-xs opacity-50 font-mono mt-1">
            Member since {new Date(profile.memberSince).toLocaleDateString()}
          </p>

          <div className="flex justify-center gap-8 mt-5 dashed-divider pt-4">
            <Link to={`/social/${userId}/followers`} className="text-center">
              <p className="font-mono text-lg">{profile.followerCount}</p>
              <p className="text-xs opacity-50 font-display uppercase">Followers</p>
            </Link>
            <Link to={`/social/${userId}/following`} className="text-center">
              <p className="font-mono text-lg">{profile.followingCount}</p>
              <p className="text-xs opacity-50 font-display uppercase">Following</p>
            </Link>
          </div>

          {!profile.isSelf && (
            <button
              onClick={toggleFollow}
              disabled={busy}
              className={profile.isFollowing ? "btn-secondary mt-5" : "btn-primary mt-5"}
            >
              {profile.isFollowing ? "Following" : "Follow"}
            </button>
          )}

          <div className="mt-6">
  <h2 className="text-xs uppercase opacity-50 font-display mb-3">Posts</h2>
  {posts.length === 0 ? (
    <p className="text-xs opacity-40 font-mono">No posts yet.</p>
  ) : (
    <div className="flex flex-col gap-3">
      {posts.map((post) => (
        <div key={post._id} className="tag-card p-3">
          <div className="flex gap-2 overflow-x-auto">
            {post.items.map((item, i) => (
              <img key={i} src={item.imageUrl} alt={item.name} className="w-16 h-20 object-contain shrink-0" style={{ backgroundColor: "var(--color-muslin)" }} />
            ))}
          </div>
          {post.caption && <p className="text-xs mt-2">{post.caption}</p>}
        </div>
      ))}
    </div>
  )}
</div>
        </div>
      </div>
    </div>
  );
}

export default PublicProfilePage;