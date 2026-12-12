import { Menu, Mail } from "../components/icons";
import { Brand } from "../components/Brand";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import api from "../api/axios";
import { connectLive } from "../api/live";
import useAuthStore from "../store/authStore";
import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const token = useAuthStore((state) => state.token);
  const client = useQueryClient();
  const [notice, setNotice] = useState("");
  const { data: profile } = useQuery({
    queryKey: ["profile", token], queryFn: async () => (await api.get("/auth/me")).data,
  });
  useEffect(() => {
    const socket = connectLive({ token }, () => {
      for (const key of ["tickets", "ticket", "messages", "stats", "workspace"]) {
        client.invalidateQueries({ queryKey: [key] });
      }
    });
    return () => { socket.disconnect(); };
  }, [client, token]);

  const verify = async () => {
    try {
      setNotice((await api.post("/account/verify")).data.message);
    } catch (error) {
      setNotice(error.response?.data?.message || "Unable to send email.");
    }
  };

  return (
    <div className="desk min-h-screen">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      {/* Main content area */}
      <main className="min-h-screen md:ml-64">
        <div className="sticky top-0 z-10 flex items-center justify-between md:hidden app-card border-b border-[var(--border-color)] px-4 py-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm app-card-soft"
          >
            <Menu size={16}/>
            Menu
          </button><Brand/>
        </div>
        <div className="max-w-5xl mx-auto p-4 sm:p-6 md:p-8">
          {profile && !profile.verified && (
            <div className="mb-6 flex flex-wrap items-center gap-2 text-sm app-card rounded-xl px-4 py-3">
              <Mail size={17}/><button className="text-blue-700 font-medium" onClick={verify}>Verify email</button>
              <span role="status" className="ml-2">{notice || profile.email}</span>
            </div>
          )}
          <Outlet />
        </div>
      </main>
    </div>
  );
}
