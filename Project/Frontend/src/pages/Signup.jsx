import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import useAuthStore from "../store/authStore";
import { useTheme } from "../context/useTheme";

export default function Signup() {
  const [form, setForm] = useState({
    companyName: "",
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { isMidnight, toggleTheme } = useTheme();

  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const { data } = await api.post("/auth/signup", form);
      login(data);
      navigate("/tickets");
    } catch (err) {
      const message =
        err.response?.data?.message ||
        (err.request
          ? "Server se connection nahi ho pa raha. Backend chal raha hai kya?"
          : "Signup failed. Please try again.");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    {
      key: "companyName",
      label: "Business/Company Name",
      placeholder: "Acme Labs",
      type: "text",
    },
    {
      key: "name",
      label: "Your Name",
      placeholder: "Priya Sharma",
      type: "text",
    },
    {
      key: "email",
      label: "Email Address",
      placeholder: "you@company.com",
      type: "email",
    },
    {
      key: "password",
      label: "Password",
      placeholder: "Minimum 6 characters",
      type: "password",
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <button
        type="button"
        onClick={toggleTheme}
        className="absolute top-4 right-4 px-3 py-1.5 text-xs rounded-lg app-card-soft">
        {isMidnight ? "Light Theme" : "Midnight Theme"}
      </button>
      <div className="w-full max-w-md">
        <div className="app-card rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-4 shadow-lg">
              <span className="text-2xl">💬</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              Create Workspace
            </h1>
            <p className="text-(--text-muted) text-sm mt-1">
              Always free for small teams
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-6 flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-4">
            {fields.map(({ key, label, placeholder, type }) => (
              <div key={key}>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  {label}
                </label>
                <input
                  id={`signup-${key}`}
                  name={key}
                  type={type}
                  value={form[key]}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  placeholder={placeholder}
                  required
                  minLength={key === "password" ? 6 : undefined}
                  autoComplete={
                    key === "email"
                      ? "email"
                      : key === "password"
                        ? "new-password"
                        : "on"
                  }
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm
                             focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                             transition bg-slate-50 focus:bg-white"
                />
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400
                         text-white font-semibold py-3 rounded-xl text-sm
                         transition shadow-md mt-2 disabled:cursor-not-allowed">
              {loading ? "Creating..." : "Create Workspace →"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-blue-600 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
