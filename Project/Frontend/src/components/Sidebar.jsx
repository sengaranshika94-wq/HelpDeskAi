import { useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";
import { useTheme } from "../context/useTheme";

const navItems = [
  { path: "/tickets", label: "Tickets", icon: "🎫", adminOnly: false },
  { path: "/admin", label: "Admin Panel", icon: "⚙️", adminOnly: true },
];

export default function Sidebar({ isOpen = false, onClose = () => {} }) {
  const { pathname } = useLocation();
  const { user, logout } = useAuthStore();
  const { isMidnight, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const client = useQueryClient();
  const handleLogout = () => {
    client.clear();
    logout();
    navigate("/login");
  };

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onClose}
          className="md:hidden fixed inset-0 z-20 bg-black/40"
        />
      )}
      <aside
        className={`w-64 min-h-screen app-card flex flex-col fixed left-0 top-0 z-30 transform transition-transform duration-200
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0`}
      >
      {/* Brand */}
      <div className="p-5 border-b border-[var(--border-color)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center text-xl shadow-lg shrink-0">
            💬
          </div>
          <div className="min-w-0">
            <p className="text-[var(--text-main)] font-bold text-sm truncate">
              HelpdeskAI
            </p>
            <p className="text-[var(--text-muted)] text-xs truncate">{user?.name}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          if (item.adminOnly && user?.role !== "admin") return null;

          const isActive =
            pathname === item.path || pathname.startsWith(item.path + "/");

          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
                ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-900/30"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-white/10"
                }`}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User Info + Logout */}
      <div className="p-4 border-t border-[var(--border-color)]">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-[var(--text-main)] text-xs font-semibold truncate">
              {user?.name}
            </p>
            <p className="text-[var(--text-muted)] text-xs capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={toggleTheme}
          className="w-full text-left text-xs px-3 py-2 rounded-lg mb-2 transition flex items-center gap-2 app-card-soft"
        >
          <span>{isMidnight ? "☀️" : "🌙"}</span>
          {isMidnight ? "Switch to Light Theme" : "Switch to Midnight Theme"}
        </button>
        <button
          onClick={handleLogout}
          className="w-full text-left text-[var(--text-muted)] hover:text-[var(--text-main)] text-xs px-3 py-2
                     rounded-lg hover:bg-white/10 transition flex items-center gap-2"
        >
          <span>→</span> Sign out
        </button>
      </div>
      </aside>
    </>
  );
}
