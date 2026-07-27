import { useState } from "react";
import api from "../api/axios";
import useAuthStore from "../store/authStore";
import Navbar from "../components/Navbar";

const CATEGORIES = ["top", "bottom", "outerwear", "footwear", "accessory"];
const STYLES = ["casual", "formal", "streetwear", "minimalist", "athleisure"];
const COLOR_OPTIONS = ["black", "white", "navy", "beige", "olive", "red", "pastel", "grey"];

function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const login = useAuthStore((s) => s.login);

  const [heightCm, setHeightCm] = useState(user?.heightCm || "");
  const [preferredCategories, setPreferredCategories] = useState(user?.preferences?.preferredCategories || []);
  const [favoriteColors, setFavoriteColors] = useState(user?.preferences?.favoriteColors || []);
  const [stylePreference, setStylePreference] = useState(user?.preferences?.stylePreference || "");
  const [saved, setSaved] = useState(false);

  const toggle = (list, setList, value) =>
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const handleSave = async () => {
    const { data } = await api.patch("/auth/profile", {
      heightCm: heightCm ? Number(heightCm) : undefined,
      preferences: { preferredCategories, favoriteColors, stylePreference },
    });
    login({ ...user, ...data, token });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const chipStyle = (active) => (active ? "btn-primary" : "btn-secondary");

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh", color: "var(--color-ink)" }}>
      <Navbar />
      <div className="px-6 py-8 max-w-lg mx-auto">
        <h1 className="font-display text-3xl mb-1">Profile</h1>
        <p className="text-sm opacity-60 mb-8 font-mono">{user?.email}</p>

        <div className="flex flex-col gap-6">
          <div>
            <label className="text-xs uppercase opacity-50 font-display block mb-2">Height (cm)</label>
            <input
              type="number"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              placeholder="e.g. 172"
              className="input-field w-40"
            />
            <p className="text-xs opacity-40 mt-1">Used for size recommendations during try-on.</p>
          </div>

          <div>
            <label className="text-xs uppercase opacity-50 font-display block mb-2">Preferred categories</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => toggle(preferredCategories, setPreferredCategories, c)}
                  className={chipStyle(preferredCategories.includes(c))}
                  style={{ padding: "0.4rem 0.8rem", fontSize: "0.75rem", textTransform: "capitalize" }}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs uppercase opacity-50 font-display block mb-2">Favorite colors</label>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  onClick={() => toggle(favoriteColors, setFavoriteColors, c)}
                  className={chipStyle(favoriteColors.includes(c))}
                  style={{ padding: "0.4rem 0.8rem", fontSize: "0.75rem", textTransform: "capitalize" }}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs uppercase opacity-50 font-display block mb-2">Style preference</label>
            <div className="flex flex-wrap gap-2">
              {STYLES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStylePreference(s)}
                  className={chipStyle(stylePreference === s)}
                  style={{ padding: "0.4rem 0.8rem", fontSize: "0.75rem", textTransform: "capitalize" }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <button onClick={handleSave} className="btn-primary w-fit mt-2">
            {saved ? "Saved ✓" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;