import { Sparkles, ArrowLeft } from "../components/icons";
import { Download, FilePicker } from "../components/Files";
import TicketInfo from "../components/TicketInfo";
import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import useAuthStore from "../store/authStore";
import api from "../api/axios";
import { StatusBadge, PriorityDot } from "../components/StatusBadge";
import LoadingSpinner from "../components/LoadingSpinner";

const messageBubble = {
  customer: "app-card-soft text-(--text-main) self-start",
  agent: "bg-blue-600 text-white self-end",
  ai: "bg-violet-100 text-violet-900 border border-violet-200 self-start",
};

export default function TicketDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const conversationRef = useRef(null);

  const isAdmin = useAuthStore((state) => state.user?.role === "admin");
  const { data: users = [] } = useQuery({
    queryKey: ["users"],
    enabled: isAdmin,
    queryFn: async () => (await api.get("/users")).data,
  });

  const [attachment, setAttachment] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [aiSuggestion, setAiSuggestion] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const { data: ticket, isLoading: ticketLoading } = useQuery({
    queryKey: ["ticket", id],
    refetchInterval: 30000,
    queryFn: async () => {
      const { data } = await api.get(`/tickets/${id}`);
      return data;
    },
  });

  const { data: messages = [], isLoading: msgsLoading } = useQuery({
    queryKey: ["messages", id],
    queryFn: async () => {
      const { data } = await api.get(`/messages/ticket/${id}`);
      return data;
    },
    refetchInterval: 15000,
  });

  const latestMessageId = messages.at(-1)?._id;
  useEffect(() => {
    // Keep the status controls still when a new reply arrives.
    const list = conversationRef.current;
    list?.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [latestMessageId, ticketLoading]);

  const sendMutation = useMutation({
    mutationFn: (content) => api.post("/messages", { ticketId: id, content, attachment }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages", id] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      queryClient.invalidateQueries({ queryKey: ["ticket", id] });
      setAttachment(null);
      setReplyText("");
      setAiSuggestion("");
    },
    onError: (err) => {
      alert(err.response?.data?.message || "Reply could not be sent.");
    },
  });

  const statusMutation = useMutation({
    mutationFn: (updates) => api.patch(`/tickets/${id}`, updates),
    onSuccess: async ({ data }) => {
      // A read started by the previous reply can still be in flight.
      const queryKey = ["ticket", data._id];
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData(queryKey, data);
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });

  const handleAISuggest = async () => {
    setAiLoading(true);
    try {
      const { data } = await api.post("/ai/suggest-reply", { ticketId: id });
      setAiSuggestion(data.reply);
      setReplyText(data.reply);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "AI could not generate a suggestion. Please try again.",
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    sendMutation.mutate(replyText.trim());
  };

  if (ticketLoading) return <LoadingSpinner text="Loading ticket..." />;
  if (!ticket)
    return (
      <div className="text-center py-16">
        <p className="text-slate-400">Ticket not found</p>
        <button
          onClick={() => navigate("/tickets")}
          className="text-blue-600 text-sm mt-2 hover:underline">
          ← Back
        </button>
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back */}
      <button
        onClick={() => navigate("/tickets")}
        className="text-slate-400 hover:text-slate-700 text-sm mb-5 flex items-center gap-1 transition">
        <ArrowLeft size={16}/> Back to tickets
      </button>

      {/* Ticket Header */}
      <div className="app-card rounded-2xl p-4 sm:p-6 mb-4">
        <div className="flex flex-wrap items-start gap-3 sm:gap-4">
          <PriorityDot priority={ticket.priority} />
          <div className="flex-1 min-w-44 wrap-anywhere">
            <h1 className="text-lg font-bold text-slate-900 leading-tight">
              {ticket.subject}
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              {ticket.customerName}
              {ticket.customerEmail && ` · ${ticket.customerEmail}`}
            </p>
            <TicketInfo ticket={ticket} />
            {ticket.assignedTo && (
              <p className="text-slate-400 text-xs mt-1">
                Assigned to: {ticket.assignedTo.name}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2 justify-end">
            <StatusBadge
              value={ticket.category}
              type="category"
            />
            <StatusBadge
              value={ticket.status}
              type="status"
            />
          </div>
        </div>

        {isAdmin && (
          <label className="flex items-center gap-3 mt-4 text-sm">
            Assigned to
            <select className="app-card p-2 rounded-lg" value={ticket.assignedTo?._id || ""}
              disabled={statusMutation.isPending}
              onChange={(event) => statusMutation.mutate({ assignedTo: event.target.value || null })}>
              <option value="">Unassigned</option>
              {ticket.assignedTo && !users.some((user) => user.isActive && user._id === ticket.assignedTo._id) && (
                <option disabled value={ticket.assignedTo._id}>{ticket.assignedTo.name}</option>
              )}
              {users.filter((user) => user.isActive).map((user) => (
                <option key={user._id} value={user._id}>{user.name}</option>
              ))}
            </select>
          </label>
        )}
        {statusMutation.isError && <p role="alert">Ticket update failed.</p>}
        {/* Status Buttons */}
        <div className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-slate-100">
          {["open", "in-progress", "resolved", "closed"].map((s) => (
            <button
              key={s}
              onClick={() => statusMutation.mutate({ status: s })}
              disabled={ticket.status === s || statusMutation.isPending}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium border transition
                ${
                  ticket.status === s
                    ? "bg-slate-900 text-white border-slate-900"
                    : "border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50"
                }`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="app-card rounded-2xl mb-4 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
          <h2 className="text-sm font-semibold text-(--text-main)">
            Conversation ({messages.length} messages)
          </h2>
        </div>

        <div ref={conversationRef} className="p-3 sm:p-4 flex flex-col gap-3 max-h-96 overflow-y-auto">
          {msgsLoading ? (
            <div className="text-slate-400 text-sm text-center py-8">
              Loading messages...
            </div>
          ) : messages.length === 0 ? (
            <div className="text-slate-400 text-sm text-center py-8">
              No messages yet
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg._id}
                className={`flex ${msg.sender === "agent" ? "justify-end" : "justify-start"}`}>
                <div className="wrap-anywhere max-w-[85%] sm:max-w-sm">
                  <p className="text-xs text-slate-400 mb-1 px-1">
                    {msg.sender === "ai" ? "HelpDeskAI" : msg.senderName}
                  </p>
                  <div
                    className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${messageBubble[msg.sender]}`}>
                    {msg.content}
                    <Download file={msg.attachment} />
                    {msg.delivery && <p className="text-xs mt-1">Email · {msg.delivery}</p>}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Reply Box */}
      <div className="app-card rounded-2xl p-4 sm:p-5">
        {(ticket.status === "resolved" || ticket.status === "closed") && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-3 mb-4">
            <p className="text-green-700 font-semibold text-sm">
              This ticket is currently {ticket.status}. You can still reply and
              reopen if needed.
            </p>
          </div>
        )}
          {/* AI Suggestion Preview */}
          {aiSuggestion && (
            <div className="bg-violet-50 border border-violet-200 rounded-xl p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-violet-600">
                  AI suggestion
                </p>
                <button
                  onClick={() => setAiSuggestion("")}
                  className="text-violet-400 hover:text-violet-600 text-xs">
                  Dismiss
                </button>
              </div>
              <p className="text-sm text-violet-900 leading-relaxed">
                {aiSuggestion}
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
            <label className="text-sm font-semibold text-slate-700">
              Write reply
            </label>
            <button
              onClick={handleAISuggest}
              disabled={aiLoading}
              className="flex items-center gap-2 bg-violet-50 hover:bg-violet-100 disabled:opacity-60
                         text-violet-700 text-xs font-semibold px-4 py-2 rounded-xl border border-violet-200 transition">
              {aiLoading ? (
                <span role="status" className="t-shimmer" data-text="Drafting reply...">Drafting reply...</span>
              ) : (
                <><Sparkles size={15}/> Draft reply</>
              )}
            </button>
          </div>

          <form onSubmit={handleSend}>
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write your response or use the AI suggestion..."
              rows={4}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none mb-3"
            />
            {ticket.channel !== "email" && <FilePicker file={attachment} onChange={setAttachment} />}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!replyText.trim() || sendMutation.isPending}
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed
                           text-white font-semibold text-sm px-6 py-2.5 rounded-xl transition">
                {sendMutation.isPending ? "Sending..." : "Send reply"}
              </button>
            </div>
          </form>
      </div>
    </div>
  );
}
