import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import api from "../api/axios";
import useAuthStore from "../store/authStore";
import { AuthLayout } from "../components/Brand";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/tickets";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data } = await api.post("/auth/login", form);
      login(data);
      navigate(from, { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        (err.request
          ? "Unable to reach the server. Please try again."
          : "Login failed. Please try again.");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to your HelpDeskAI workspace."
    >
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-6 flex items-center gap-2">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Email Address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            value={form.email}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, email: e.target.value }))
            }
            placeholder="you@company.com"
            required
            autoFocus
            autoComplete="off"
            className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm
                           focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                           transition bg-slate-50 focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Password
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            value={form.password}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, password: e.target.value }))
            }
            placeholder="••••••••"
            required
            autoComplete="off"
            className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm
                           focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                           transition bg-slate-50 focus:bg-white"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400
                         text-white font-semibold py-3 rounded-xl text-sm
                         transition shadow-md hover:shadow-lg disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Signing in...
            </span>
          ) : (
            "Sign in"
          )}
        </button>
      </form>
      <Link to="/account" className="block text-sm underline mt-4">
        Forgot password?
      </Link>

      <p className="text-center text-sm text-slate-500 mt-6">
        Need a workspace?{" "}
        <Link
          to="/signup"
          className="text-blue-600 hover:text-blue-700 font-semibold hover:underline"
        >
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
}
