import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import useAuthStore from "../store/authStore";
import { AuthLayout } from "../components/Brand";

export default function Signup() {
  const [form, setForm] = useState({
    companyName: "",
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
          ? "Unable to reach the server. Please try again."
          : "Signup failed. Please try again.");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    {
      key: "companyName",
      label: "Company name",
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
    <AuthLayout
      title="Create your workspace"
      description="Start taking support requests with your team."
    >
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-6 flex items-center gap-2">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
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
                         transition shadow-md mt-2 disabled:cursor-not-allowed"
        >
          {loading ? "Creating..." : "Create workspace"}
        </button>
      </form>

      <p className="text-center text-sm text-slate-500 mt-6">
        Already have an account?{" "}
        <Link
          to="/login"
          className="text-blue-600 font-semibold hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
