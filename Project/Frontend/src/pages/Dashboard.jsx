import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-transparent">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      {/* Main content area */}
      <main className="min-h-screen md:ml-64">
        <div className="sticky top-0 z-20 md:hidden app-card border-b border-[var(--border-color)] px-4 py-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm app-card-soft"
          >
            <span>☰</span>
            Menu
          </button>
        </div>
        <div className="max-w-5xl mx-auto p-4 sm:p-6 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
