import { useState } from "react";
import api from "../api/axios";
import useAuthStore from "../store/authStore";

function HeightPrompt({ onSaved }) {
  const [height, setHeight] = useState("");
  const [error, setError] = useState("");
  const login = useAuthStore((s) => s.login);
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.patch("/auth/profile", { heightCm: Number(height) });
      login({ ...user, ...data, token });
      onSaved(Number(height));
    } catch (err) {
      setError(err.response?.data?.message || "Could not save height");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex flex-col gap-2 w-64">
      <p className="text-sm text-neutral-300">Enter your height for size recommendations</p>
      <input
        type="number"
        placeholder="Height in cm (e.g. 172)"
        value={height}
        onChange={(e) => setHeight(e.target.value)}
        required
        className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm outline-none focus:border-neutral-500"
      />
      {error && <p className="text-red-400 text-xs">{error}</p>}
      <button type="submit" className="bg-neutral-100 text-neutral-950 rounded-lg py-2 text-sm font-medium">
        Save
      </button>
    </form>
  );
}

export default HeightPrompt;