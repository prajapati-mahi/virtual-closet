import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { Sparkles, Mail, Lock, User, ArrowRight, KeyRound, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/axios";
import useAuthStore from "../store/authStore";

function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialToken = searchParams.get("token");
  const initialMode = searchParams.get("mode") || (initialToken ? "reset" : "login");

  const [mode, setMode] = useState(initialMode); // 'login', 'signup', 'forgot', 'reset', 'otp'
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    newPassword: "",
    otpCode: "",
  });
  const [resetToken, setResetToken] = useState(initialToken || "");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      if (mode === "login") {
        const { data } = await api.post("/auth/login", { email: form.email, password: form.password });
        login(data);
        navigate("/");
      } else if (mode === "signup") {
        const { data } = await api.post("/auth/signup", {
          name: form.name,
          email: form.email,
          password: form.password,
        });
        login(data);
        navigate("/profile");
      } else if (mode === "forgot") {
        const { data } = await api.post("/auth/forgot-password", { email: form.email });
        setSuccessMsg(data.message || "Reset link sent!");
      } else if (mode === "reset") {
        const { data } = await api.post("/auth/reset-password", {
          token: resetToken,
          newPassword: form.newPassword,
        });
        setSuccessMsg(data.message || "Password reset successfully!");
        setTimeout(() => setMode("login"), 2500);
      } else if (mode === "otp") {
        const { data } = await api.post("/auth/verify-otp", {
          email: form.email,
          otpCode: form.otpCode,
        });
        login(data);
        navigate("/");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Authentication request failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!form.email) {
      setError("Please enter your email to send OTP code");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/send-otp", { email: form.email });
      setSuccessMsg(data.message);
      setMode("otp");
      if (data.devOtp) {
        setForm((prev) => ({ ...prev, otpCode: data.devOtp }));
      }
    } catch (err) {
      setError(err.response?.data?.message || "Could not send OTP code");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md p-8 rounded-3xl bg-neutral-900/80 backdrop-blur-2xl border border-neutral-800 shadow-2xl relative z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 mx-auto flex items-center justify-center text-amber-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="font-luxury text-2xl font-bold text-neutral-100">
            {mode === "login"
              ? "Welcome to AURA"
              : mode === "signup"
              ? "Join AURA Wardrobe"
              : mode === "forgot"
              ? "Recover Password"
              : mode === "reset"
              ? "Set New Password"
              : "Verify 6-Digit OTP"}
          </h1>
          <p className="text-xs text-neutral-400 font-sans-lux">
            {mode === "login"
              ? "Access your personal AI closet and recommendations"
              : mode === "signup"
              ? "Start digitizing and elevating your style"
              : "Enter your verified credentials to proceed"}
          </p>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="text-xs text-neutral-400 block mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  name="name"
                  type="text"
                  placeholder="e.g. Elena Rostova"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="w-full pl-9 pr-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50"
                />
              </div>
            </div>
          )}

          {mode !== "reset" && (
            <div>
              <label className="text-xs text-neutral-400 block mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="w-full pl-9 pr-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50"
                />
              </div>
            </div>
          )}

          {(mode === "login" || mode === "signup") && (
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs text-neutral-400">Password</label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => setMode("forgot")}
                    className="text-[11px] text-amber-400 hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                  className="w-full pl-9 pr-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50"
                />
              </div>
            </div>
          )}

          {mode === "reset" && (
            <div>
              <label className="text-xs text-neutral-400 block mb-1">New Secure Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  name="newPassword"
                  type="password"
                  placeholder="At least 6 characters"
                  value={form.newPassword}
                  onChange={handleChange}
                  required
                  minLength={6}
                  className="w-full pl-9 pr-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50"
                />
              </div>
            </div>
          )}

          {mode === "otp" && (
            <div>
              <label className="text-xs text-neutral-400 block mb-1">6-Digit OTP Code</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  name="otpCode"
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  value={form.otpCode}
                  onChange={handleChange}
                  required
                  className="w-full pl-9 pr-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-xs font-mono tracking-widest text-center text-emerald-400 font-bold focus:outline-none focus:border-emerald-500/50"
                />
              </div>
            </div>
          )}

          {error && <p className="text-xs text-red-400 font-medium py-1">{error}</p>}
          {successMsg && <p className="text-xs text-emerald-400 font-medium py-1">{successMsg}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-gold py-3 text-xs font-bold rounded-xl cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              "Authenticating..."
            ) : mode === "login" ? (
              "Sign In to Closet"
            ) : mode === "signup" ? (
              "Create Account"
            ) : mode === "forgot" ? (
              "Send Reset Link"
            ) : mode === "reset" ? (
              "Update Password"
            ) : (
              "Verify OTP & Sign In"
            )}
          </button>

          {/* 1-Click Demo Stylist Account */}
          {mode === "login" && (
            <button
              type="button"
              disabled={loading}
              onClick={async () => {
                setError("");
                setLoading(true);
                try {
                  const { data } = await api.post("/auth/demo-login");
                  login(data);
                  navigate("/");
                } catch (err) {
                  setError("Demo login failed");
                } finally {
                  setLoading(false);
                }
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-amber-500/40 text-xs font-medium text-amber-300 flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              1-Click Demo Stylist Sign In (Instant Access)
            </button>
          )}
        </form>

        {/* Quick OTP or Password-less option */}
        {mode === "login" && (
          <div className="text-center">
            <button
              type="button"
              onClick={handleSendOtp}
              className="text-xs text-neutral-400 hover:text-emerald-400 transition-colors"
            >
              Or Sign In with One-Time Passcode (OTP) →
            </button>
          </div>
        )}

        {/* Divider */}
        {(mode === "login" || mode === "signup") && (
          <>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-neutral-800" />
              <span className="text-[10px] uppercase font-mono text-neutral-500">or continue with</span>
              <div className="flex-1 h-px bg-neutral-800" />
            </div>

            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={async (credentialResponse) => {
                  try {
                    const { data } = await api.post("/auth/google", {
                      credential: credentialResponse.credential,
                    });
                    login(data);
                    navigate("/");
                  } catch (err) {
                    setError(err.response?.data?.message || "Google sign-in failed");
                  }
                }}
                onError={() => setError("Google sign-in failed")}
                theme="filled_black"
                shape="pill"
              />
            </div>
          </>
        )}

        {/* Footer Mode Switcher */}
        <div className="text-center pt-2 border-t border-neutral-800/80">
          {mode === "login" ? (
            <button
              onClick={() => {
                setMode("signup");
                setError("");
                setSuccessMsg("");
              }}
              className="text-xs text-neutral-400 hover:text-amber-300"
            >
              Don't have an account? <span className="font-semibold underline">Sign up free</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setMode("login");
                setError("");
                setSuccessMsg("");
              }}
              className="text-xs text-neutral-400 hover:text-amber-300"
            >
              Already have an account? <span className="font-semibold underline">Log in</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default AuthPage;