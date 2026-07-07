"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import { API_URL } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState("demo@flowcanvas.app");
  const [password, setPassword] = useState("DemoPass123!");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post(`${API_URL}/auth/login/`, { email, password });
      setAuth(data.user, data.access, data.refresh);
      router.push("/tasks");
    } catch {
      toast.error("Email or password didn't match.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper bg-grid bg-grid px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <rect x="1" y="1" width="26" height="26" rx="4" stroke="#1F5C8B" strokeWidth="1.5" />
              <path d="M8 19L13 9L19 19" stroke="#1F5C8B" strokeWidth="1.5" strokeLinejoin="round" />
              <circle cx="13" cy="9" r="1.4" fill="#E2900F" />
            </svg>
            <span className="font-display font-semibold text-xl tracking-tight text-ink">
              Flowcanvas
            </span>
          </div>
          <p className="text-sm text-ink-soft">Plan your day. Mark up your images.</p>
        </div>

        <div className="relative bg-white border border-line rounded-lg p-7 shadow-[0_1px_2px_rgba(20,23,31,0.04)]">
          {/* Registration-mark corners — a small nod to the drafting-table idea */}
          <span className="absolute -top-px -left-px w-3 h-3 border-t-2 border-l-2 border-blueprint rounded-tl-lg" />
          <span className="absolute -top-px -right-px w-3 h-3 border-t-2 border-r-2 border-blueprint rounded-tr-lg" />
          <span className="absolute -bottom-px -left-px w-3 h-3 border-b-2 border-l-2 border-blueprint rounded-bl-lg" />
          <span className="absolute -bottom-px -right-px w-3 h-3 border-b-2 border-r-2 border-blueprint rounded-br-lg" />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="text-xs font-medium text-ink-soft uppercase tracking-wide">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full mt-1.5 border border-line rounded-md px-3 py-2 text-sm bg-paper focus:bg-white focus:outline-none focus:ring-2 focus:ring-blueprint/40 focus:border-blueprint transition-colors"
              />
            </div>
            <div>
              <label htmlFor="password" className="text-xs font-medium text-ink-soft uppercase tracking-wide">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full mt-1.5 border border-line rounded-md px-3 py-2 text-sm bg-paper focus:bg-white focus:outline-none focus:ring-2 focus:ring-blueprint/40 focus:border-blueprint transition-colors"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blueprint text-white rounded-md py-2.5 text-sm font-medium hover:bg-blueprint-deep disabled:opacity-50 transition-colors"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>
        <p className="text-center text-xs text-ink-faint mt-4 font-mono">
          demo@flowcanvas.app / DemoPass123! — pre-filled, just sign in
        </p>
      </div>
    </div>
  );
}
