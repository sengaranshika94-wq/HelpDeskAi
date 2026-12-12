import { Brand } from "./Brand";
import { Inbox, Settings, Moon, Sun, LogOut } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";
import { useTheme } from "../context/useTheme";

const navItems = [
  { path: "/tickets", label: "Tickets", icon: Inbox, adminOnly: false },
  { path: "/admin", label: "Admin Panel", icon: Settings, adminOnly: true },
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
        className={`w-64 h-dvh overflow-y-auto app-card flex flex-col fixed left-0 top-0 z-30 transform transition-transform duration-200
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0`}
      >
      <div className="px-6 py-7"><Brand/></div>
      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        <p className="text-xs text-slate-500 px-4 mb-3">Workspace</p>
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
                    ? "bg-blue-50 text-blue-700"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-slate-50"
                }`}
            >
              <item.icon size={18}/>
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
          {isMidnight ? <Sun size={16}/> : <Moon size={16}/>}
          {isMidnight ? "Switch to Light Theme" : "Switch to Midnight Theme"}
        </button>
        <button
          onClick={handleLogout}
          className="w-full text-left text-[var(--text-muted)] hover:text-[var(--text-main)] text-xs px-3 py-2
                     rounded-lg hover:bg-slate-50 transition flex items-center gap-2"
        >
          <LogOut size={16}/> Sign out
        </button>
      </div>
      </aside>
    </>
  );
}
