import { Inbox, Clock3, CircleCheck, Activity, ChartColumn, Users, BookOpen, SlidersHorizontal, MessagesSquare } from "../components/icons";
import Workspace from "../components/Workspace";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/axios";
import LoadingSpinner from "../components/LoadingSpinner";
import useAuthStore from "../store/authStore";

const extractCompanyId = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") return value._id || value.id || "";
  return "";
};

const getCompanyIdFromToken = (token) => {
  if (!token) return "";
  try {
    const payload = token.split(".")[1];
    if (!payload) return "";
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = atob(normalized);
    const parsed = JSON.parse(decoded);
    return extractCompanyId(parsed?.companyId);
  } catch {
    return "";
  }
};

export default function AdminPanel() {
  const queryClient = useQueryClient();
  const { user, companyId, token } = useAuthStore();
  const [activeTab, setActiveTab] = useState("stats");
  const [copiedField, setCopiedField] = useState("");
  const [newAgent, setNewAgent] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [addError, setAddError] = useState("");
  const [newFaq, setNewFaq] = useState({ question: "", answer: "" });
  const [faqError, setFaqError] = useState("");

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: async () => {
      const { data } = await api.get("/users/stats");
      return data;
    },
  });

  const { data: users = [], isLoading: usersLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const { data } = await api.get("/users");
      return data;
    },
  });

  const { data: faqs = [], isLoading: faqsLoading } = useQuery({
    queryKey: ["faqs"],
    queryFn: async () => {
      const { data } = await api.get("/users/faqs");
      return data;
    },
  });

  const aiMutation = useMutation({
    mutationFn: (aiEnabled) => api.patch("/users/settings/ai", { aiEnabled }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["stats"] }),
  });

  const addAgentMutation = useMutation({
    mutationFn: (d) => api.post("/users", { ...d, role: "agent" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      setNewAgent({ name: "", email: "", password: "" });
      setAddError("");
    },
    onError: (e) =>
      setAddError(e.response?.data?.message || "Agent could not be added."),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => api.patch(`/users/${id}`, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      // Pausing an agent transfers active tickets. Discard old detail views before reopening.
      queryClient.removeQueries({ queryKey: ["ticket"], type: "inactive" });
      queryClient.invalidateQueries({ queryKey: ["ticket"] });
      queryClient.invalidateQueries({ queryKey: ["workspace"] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });

  const addFaqMutation = useMutation({
    mutationFn: (d) => api.post("/users/faqs", d),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["faqs"] });
      setNewFaq({ question: "", answer: "" });
      setFaqError("");
    },
    onError: (e) =>
      setFaqError(e.response?.data?.message || "FAQ could not be added."),
  });

  const deleteFaqMutation = useMutation({
    mutationFn: (index) => api.delete(`/users/faqs/${index}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["faqs"] }),
  });

  const statCards = stats
    ? [
        {
          label: "Total Tickets",
          value: stats.totalTickets,
          icon: MessagesSquare, bg: "bg-blue-50",
          text: "text-blue-700",
        },
        {
          label: "Open",
          value: stats.openTickets,
          icon: Inbox, bg: "bg-yellow-50",
          text: "text-yellow-700",
        },
        {
          label: "In Progress",
          value: stats.inProgressTickets,
          icon: Activity, bg: "bg-orange-50",
          text: "text-orange-700",
        },
        {
          label: "Resolved",
          value: stats.resolvedTickets,
          icon: CircleCheck, bg: "bg-green-50",
          text: "text-green-700",
        },
        {
          label: "Agents",
          value: stats.agentCount,
          icon: Users, bg: "bg-purple-50",
          text: "text-purple-700",
        },
        {
          label: "Last 24 hours",
          value: stats.recentTickets,
          icon: Clock3, bg: "bg-slate-50",
          text: "text-slate-700",
        },
      ]
    : [];

  const tabs = [
    { id: "workspace", icon: SlidersHorizontal, label: "Insights & settings" },
    { id: "stats", icon: ChartColumn, label: "Stats" },
    { id: "team", icon: Users, label: "Team" },
    { id: "faqs", icon: BookOpen, label: "FAQs" },
  ];

  const currentCompanyId =
    extractCompanyId(user?.companyId) ||
    extractCompanyId(companyId) ||
    getCompanyIdFromToken(token);
  const frontendBase =
    typeof window !== "undefined" ? window.location.origin : "";
  const customerChatLink = currentCompanyId
    ? `${frontendBase}/chat/${currentCompanyId}`
    : "";

  const copyToClipboard = async (label, value) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(""), 1500);
    } catch {
      setCopiedField("");
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Admin Panel</h1>
        <p className="text-slate-500 text-sm mt-1">
          Manage team access, monitor stats, and maintain FAQs.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 mb-6">
        <h2 className="text-base sm:text-lg font-semibold text-slate-900">
          <MessagesSquare size={20} className="inline mr-2 text-blue-600"/>Customer chat
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Share the chat link with customers or embed the widget on your site.
        </p>
        {!currentCompanyId ? (
          <p className="mt-3 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            Company ID is not available in current session. Please log out and
            log in again.
          </p>
        ) : (
          <div className="mt-4 grid lg:grid-cols-[1fr_2fr] gap-3">
            <div className="min-w-0 bg-slate-50 rounded-xl border border-slate-200 p-3">
              <p className="text-xs uppercase tracking-wide text-slate-500 mb-1">
                Company ID
              </p>
              <div className="flex flex-wrap gap-2 items-center">
                <code className="block text-xs sm:text-sm text-slate-800 break-all">
                  {currentCompanyId}
                </code>
                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard("companyId", currentCompanyId)
                  }
                  className="sm:ml-auto px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  {copiedField === "companyId" ? "Copied" : "Copy ID"}
                </button>
              </div>
            </div>
            <div className="min-w-0 bg-slate-50 rounded-xl border border-slate-200 p-3">
              <p className="text-xs uppercase tracking-wide text-slate-500 mb-1">
                Customer Support Link
              </p>
              <div className="flex flex-wrap gap-2 items-center">
                <code className="block text-xs sm:text-sm text-slate-800 break-all">
                  {customerChatLink}
                </code>
                <button
                  type="button"
                  onClick={() => copyToClipboard("chatLink", customerChatLink)}
                  className="sm:ml-auto px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  {copiedField === "chatLink" ? "Copied" : "Copy Link"}
                </button>
                <button type="button" className="shrink-0 text-xs text-blue-700 font-medium"
                  onClick={() => copyToClipboard("embed",
                    `<iframe title="Customer support" src="${customerChatLink}" width="100%" height="600" style="max-width:480px;border:0"></iframe>`)}>
                  {copiedField === "embed" ? "Copied" : "Copy embed code"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 app-card p-1 rounded-xl mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id} aria-pressed={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
              activeTab === tab.id
                ? "bg-blue-50 text-blue-700"
                : "text-slate-500 hover:text-slate-700"
            }`}>
            <tab.icon size={16}/>{tab.label}
          </button>
        ))}
      </div>

      <div key={activeTab} className="admin-view">
      {/* Stats Tab */}
      {activeTab === "workspace" && <Workspace users={users} />}
      {activeTab === "stats" &&
        (statsLoading ? (
          <LoadingSpinner text="Loading stats..." />
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
              {statCards.map((s) => (
                <div
                  key={s.label}
                  className="app-card rounded-2xl p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-slate-600">{s.label}</p>
                    <s.icon size={30} className={`shrink-0 rounded-lg p-1.5 ${s.bg} ${s.text}`}/>
                  </div>
                  <p className="mt-2 text-3xl font-semibold tracking-tight">
                    {s.value ?? "—"}
                  </p>
                </div>
              ))}
            </div>

            {stats?.ticketsByCategory?.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h3 className="font-semibold text-slate-900 mb-4">
                  Category Breakdown
                </h3>
                <div className="space-y-3">
                  {stats.ticketsByCategory.map((cat) => (
                    <div
                      key={cat._id}
                      className="flex items-center gap-3">
                      <span className="text-sm text-slate-600 w-24 shrink-0">
                        {cat._id || "Unknown"}
                      </span>
                      <div className="flex-1 bg-slate-100 rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full transition-all"
                          style={{
                            width: `${(cat.count / stats.totalTickets) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-slate-700 w-8">
                        {cat.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ))}

      {/* Team Tab */}
      {activeTab === "team" && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Add Agent */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              Add New Agent
            </h2>
            {addError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-2 text-sm mb-4">
                {addError}
              </div>
            )}
            <div className="space-y-3">
              {[
                { key: "name", placeholder: "Agent name", type: "text" },
                { key: "email", placeholder: "Agent email", type: "email" },
                {
                  key: "password",
                  placeholder: "Temporary password (min 6)",
                  type: "password",
                },
              ].map(({ key, placeholder, type }) => (
                <input
                  key={key}
                  type={type}
                  placeholder={placeholder}
                  value={newAgent[key]}
                  onChange={(e) =>
                    setNewAgent({ ...newAgent, [key]: e.target.value })
                  }
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ))}
              <button
                onClick={() => addAgentMutation.mutate(newAgent)}
                disabled={
                  addAgentMutation.isPending ||
                  !newAgent.name ||
                  !newAgent.email ||
                  !newAgent.password
                }
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed
                           text-white font-semibold py-2.5 rounded-xl text-sm transition">
                {addAgentMutation.isPending ? "Adding..." : "Add Agent"}
              </button>
            </div>
          </div>

          {/* Team List */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              Team Members
            </h2>
            {usersLoading ? (
              <LoadingSpinner text="Loading..." />
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {users.length === 0 ? (
                  <p className="text-slate-400 text-sm">
                    No team members found
                  </p>
                ) : (
                  users.map((u) => (
                    <div
                      key={u._id}
                      className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
                      <div className="w-9 h-9 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 text-sm font-bold shrink-0">
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {u.name}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {u.email} · {u.role}
                        </p>
                      </div>
                      <button
                        disabled={u._id === user.id || toggleMutation.isPending}
                        onClick={() =>
                          toggleMutation.mutate({
                            id: u._id,
                            isActive: !u.isActive,
                          })
                        }
                        className={`text-xs px-3 py-1 rounded-lg font-medium transition shrink-0 ${
                          u.isActive
                            ? "bg-green-50 text-green-700 hover:bg-red-50 hover:text-red-700"
                            : "bg-red-50 text-red-700 hover:bg-green-50 hover:text-green-700"
                        }`}>
                        {u.isActive ? "✓ Active" : "✗ Inactive"}
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* FAQ Tab */}
      {activeTab === "faqs" && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Add FAQ */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-2">
              Add FAQ
            </h2>
            <p className="text-slate-500 text-xs mb-4">
              Add common questions so AI can automatically reply to customers.
            </p>
            {stats && (
              <label className="flex gap-2 mb-4">
                <input type="checkbox" checked={stats.aiEnabled} disabled={aiMutation.isPending}
                  onChange={(event) => aiMutation.mutate(event.target.checked)} />
                Enable FAQ replies, Groq classification and drafts
              </label>
            )}
            {aiMutation.isError && <p role="alert">Could not save AI settings.</p>}
            {faqError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-2 text-sm mb-4">
                {faqError}
              </div>
            )}
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Question: What are your store hours?"
                value={newFaq.question}
                onChange={(e) =>
                  setNewFaq({ ...newFaq, question: e.target.value })
                }
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <textarea
                placeholder="Answer: We are open Monday-Saturday, 9am-8pm."
                value={newFaq.answer}
                onChange={(e) =>
                  setNewFaq({ ...newFaq, answer: e.target.value })
                }
                rows={3}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
              <button
                onClick={() => addFaqMutation.mutate(newFaq)}
                disabled={
                  addFaqMutation.isPending || !newFaq.question || !newFaq.answer
                }
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed
                           text-white font-semibold py-2.5 rounded-xl text-sm transition">
                {addFaqMutation.isPending ? "Adding..." : "Add FAQ"}
              </button>
            </div>
          </div>

          {/* FAQ List */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              Current FAQs ({faqs.length})
            </h2>
            {faqsLoading ? (
              <LoadingSpinner />
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {faqs.length === 0 ? (
                  <p className="text-slate-400 text-sm">
                    No FAQs yet. Add your first one.
                  </p>
                ) : (
                  faqs.map((faq, index) => (
                    <div
                      key={index}
                      className="border border-slate-100 rounded-xl p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-slate-800">
                            Q: {faq.question}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            A: {faq.answer}
                          </p>
                        </div>
                        <button
                          onClick={() => deleteFaqMutation.mutate(index)}
                          className="text-red-400 hover:text-red-600 text-xs shrink-0 mt-0.5">
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
