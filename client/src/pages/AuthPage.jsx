import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import api from "../api/axios";
import useAuthStore from "../store/authStore";

function AuthPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/signup";
      const payload = mode === "login" ? { email: form.email, password: form.password } : form;
      const { data } = await api.post(endpoint, payload);
      login(data);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh", color: "var(--color-ink)" }}
      className="flex items-center justify-center px-4"
    >
      <div className="w-full max-w-sm tag-card p-6">
        <h1 className="font-display text-2xl mb-1">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="text-sm opacity-60 mb-6">
          {mode === "login" ? "Log in to your closet" : "Start building your virtual closet"}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {mode === "signup" && (
            <input name="name" placeholder="Full name" value={form.name} onChange={handleChange} required className="input-field" />
          )}
          <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required className="input-field" />
          <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required minLength={6} className="input-field" />

          {error && <p className="text-sm" style={{ color: "var(--color-madder)" }}>{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary mt-2">
            {loading ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
          </button>
        </form>

        <div className="flex items-center gap-3 my-4">
          <div className="flex-1" style={{ borderTop: "1px dashed var(--color-stitch)" }} />
          <span className="text-xs opacity-50">or</span>
          <div className="flex-1" style={{ borderTop: "1px dashed var(--color-stitch)" }} />
        </div>

        <GoogleLogin
          onSuccess={async (credentialResponse) => {
            try {
              const { data } = await api.post("/auth/google", { credential: credentialResponse.credential });
              login(data);
              navigate("/");
            } catch (err) {
              setError(err.response?.data?.message || "Google sign-in failed");
            }
          }}
          onError={() => setError("Google sign-in failed")}
          width="100%"
        />

        <button onClick={() => setMode(mode === "login" ? "signup" : "login")} className="text-sm underline opacity-60 mt-4">
          {mode === "login" ? "Need an account? Sign up" : "Already have an account? Log in"}
        </button>
      </div>
    </div>
  );
}

export default AuthPage;