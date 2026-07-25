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
  const [preferredCategories, setPreferredCategories] = useState(
    user?.preferences?.preferredCategories || []
  );
  const [favoriteColors, setFavoriteColors] = useState(user?.preferences?.favoriteColors || []);
  const [stylePreference, setStylePreference] = useState(user?.preferences?.stylePreference || "");
  const [saved, setSaved] = useState(false);

  const toggle = (list, setList, value) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const handleSave = async () => {
    const { data } = await api.patch("/auth/profile", {
      heightCm: heightCm ? Number(heightCm) : undefined,
      preferences: { preferredCategories, favoriteColors, stylePreference },
    });
    login({ ...user, ...data, token });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <Navbar />
      <div className="px-6 py-8 max-w-lg mx-auto">
        <h1 className="text-2xl font-semibold mb-1">Profile</h1>
        <p className="text-neutral-400 text-sm mb-8">{user?.email}</p>

        <div className="flex flex-col gap-6">
          <div>
            <label className="text-sm text-neutral-400 block mb-2">Height (cm)</label>
            <input
              type="number"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              placeholder="e.g. 172"
              className="bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-sm w-40 outline-none focus:border-neutral-500"
            />
            <p className="text-xs text-neutral-600 mt-1">Used for size recommendations during try-on.</p>
          </div>

          <div>
            <label className="text-sm text-neutral-400 block mb-2">Preferred categories</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => toggle(preferredCategories, setPreferredCategories, c)}
                  className={`px-3 py-1.5 rounded-lg text-sm border capitalize ${
                    preferredCategories.includes(c)
                      ? "bg-neutral-100 text-neutral-950 border-neutral-100"
                      : "border-neutral-700 text-neutral-300"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm text-neutral-400 block mb-2">Favorite colors</label>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  onClick={() => toggle(favoriteColors, setFavoriteColors, c)}
                  className={`px-3 py-1.5 rounded-lg text-sm border capitalize ${
                    favoriteColors.includes(c)
                      ? "bg-neutral-100 text-neutral-950 border-neutral-100"
                      : "border-neutral-700 text-neutral-300"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm text-neutral-400 block mb-2">Style preference</label>
            <div className="flex flex-wrap gap-2">
              {STYLES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStylePreference(s)}
                  className={`px-3 py-1.5 rounded-lg text-sm border capitalize ${
                    stylePreference === s
                      ? "bg-neutral-100 text-neutral-950 border-neutral-100"
                      : "border-neutral-700 text-neutral-300"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleSave}
            className="bg-neutral-100 text-neutral-950 rounded-lg px-5 py-2.5 text-sm font-medium mt-2 w-fit"
          >
            {saved ? "Saved ✓" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;