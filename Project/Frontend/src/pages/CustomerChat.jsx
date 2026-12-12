import { Headset } from "../components/icons";
import { connectLive } from "../api/live";
import { Download, FilePicker } from "../components/Files";
import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { useTheme } from "../context/useTheme";

import axios from "axios";
import { normalizedBaseUrl as API_URL } from "../api/axios";

const guest = axios.create({ baseURL: API_URL, timeout: 15000 });
const getSessionKey = (companyId) => `helpdesk_customer_session_${companyId}`;

export default function CustomerChat() {
  const { companyId } = useParams();
  return <CompanyChat key={companyId} companyId={companyId} />;
}

function CompanyChat({ companyId }) {
  const { isMidnight, toggleTheme } = useTheme();
  const sessionKey = getSessionKey(companyId);
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(sessionKey)) || null;
    } catch {
      return null;
    }
  });
  const [customerInfo, setCustomerInfo] = useState({
    name: session?.customerName || "", email: session?.customerEmail || "",
  });
  const [language, setLanguage] = useState(session?.language || "Auto");
  const [attachment, setAttachment] = useState(null);
  const [rating, setRating] = useState(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!session || finished) return;
    const controller = new AbortController();
    let timer;
    let cursor = "";
    let syncing = false;
    let again = false;
    function refresh() {
      clearTimeout(timer);
      if (syncing) {
        again = true;
        return;
      }
      syncing = true;
      sync().finally(() => {
        syncing = false;
        if (again && !controller.signal.aborted) {
          again = false;
          refresh();
        }
      });
    }
    const socket = connectLive({ ticketId: session.ticketId, guestToken: session.guestToken }, refresh);
    async function sync() {
      try {
        const response = await fetch(
          `${API_URL}/messages/customer/${session.ticketId}?after=${cursor}`,
          { headers: { "X-Guest-Token": session.guestToken }, signal: controller.signal },
        );
        if (response.status === 404 || response.status === 400) {
          localStorage.removeItem(sessionKey);
          setSession(null);
          setMessages([]);
          return;
        }
        if (!response.ok) throw new Error();
        const batch = await response.json();
        setOffline(false);
        if (controller.signal.aborted) return;
        if (batch.length) {
          again = again || batch.length === 100;
          cursor = batch.at(-1)._id;
          setMessages((previous) => {
            const combined = new Map(previous.map((item) => [item._id, item]));
            for (const item of batch) combined.set(item._id, item);
            return [...combined.values()].sort((a, b) => a._id.localeCompare(b._id));
          });
        }
        if (batch.length < 100 && ["resolved", "closed"].includes(response.headers.get("X-Ticket-Status"))) {
          localStorage.removeItem(sessionKey);
          setFinished(true);
          return;
        }
      } catch {
        if (controller.signal.aborted) return;
        setOffline(true);
      }
      if (!controller.signal.aborted) timer = setTimeout(refresh, socket.connected ? 30000 : 3000);
    }
    refresh();
    return () => {
      socket.disconnect();
      controller.abort();
      clearTimeout(timer);
    };
  }, [session, sessionKey, finished]);

  const sendMessage = async (event) => {
    event.preventDefault();
    const content = message.trim();
    if (loading || !content || !customerInfo.name.trim()) return;
    setLoading(true);
    setError("");
    try {
      let current = session;
      if (!current || finished) {
        const customerName = customerInfo.name.trim();
        const customerEmail = customerInfo.email.trim();
        const { data } = await guest.post("/tickets", {
          companyId, customerName, customerEmail, attachment, language, subject: content.slice(0, 80), firstMessage: content, saveFirstMessage: true,
        });
        current = { ticketId: data._id, guestToken: data.guestToken, customerName, customerEmail, language };
        localStorage.setItem(sessionKey, JSON.stringify(current));
        setMessages([data.initialMessage]);
        setSession(current);
        setRating(null);
        setAttachment(null);
        setFinished(false);
        setMessage("");
        return;
      }
      const { data } = await guest.post("/messages/customer", { ...current, companyId, content, attachment });
      setAttachment(null);
      setMessages((previous) => previous.some((item) => item._id === data._id)
        ? previous : [...previous, data]);
      setMessage("");
    } catch (err) {
      if (err.response?.status === 409) {
        localStorage.removeItem(sessionKey);
        setFinished(true);
      } else {
        setError(err.response?.data?.message || "Message could not be sent. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sky min-h-dvh flex items-center justify-center p-4">
      <div className="w-full max-w-md app-card rounded-2xl chat-panel overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-lg">
              <Headset size={23}/>
            </div>
            <div>
              <p className="font-bold text-sm">Support Chat</p>
              <div className="flex items-center gap-1 mt-0.5">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <p className="text-blue-100 text-xs">
                  Powered by HelpDeskAI
                </p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className="ml-auto text-xs px-2 py-1 rounded-md bg-white/20 hover:bg-white/30"
              type="button">
              {isMidnight ? "Light" : "Midnight"}
            </button>
          </div>
        </div>

        {/* Form Step */}
        {!session && (
          <form
            onSubmit={sendMessage}
            className="p-5 space-y-4">
            <p className="text-(--text-muted) text-sm">
              Share your name and issue. We are here to help.
            </p>

            {error && (
              <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded-xl">
                {error}
              </div>
            )}

            <input
              type="text"
              placeholder="Your name *"
              value={customerInfo.name}
              onChange={(e) =>
                setCustomerInfo({ ...customerInfo, name: e.target.value })
              }
              required
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white/10 text-(--text-main)"
            />
            <input
              type="email"
              placeholder="Email (optional)"
              value={customerInfo.email}
              onChange={(e) =>
                setCustomerInfo({ ...customerInfo, email: e.target.value })
              }
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white/10 text-(--text-main)"
            />
            <label className="flex items-center justify-between text-sm">
              Reply language
              <select className="app-card rounded-lg p-2" value={language} onChange={(event) => setLanguage(event.target.value)}>
                {["Auto", "English", "Hindi", "Malayalam", "Tamil", "Spanish", "French", "German"].map((name) => <option key={name}>{name}</option>)}
              </select>
            </label>
            <FilePicker file={attachment} onChange={setAttachment} />
            <textarea
              placeholder="How can we help you? *"
              value={message}
              maxLength={5000}
              disabled={loading}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows={3}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-white/10 text-(--text-main)"
            />
            <button
              type="submit"
              disabled={loading || !customerInfo.name.trim() || !message.trim()}
              className="w-full app-btn-primary disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl text-sm transition shadow-md">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Connecting...
                </span>
              ) : (
                "Start chat"
              )}
            </button>
          </form>
        )}

        {/* Chat Step */}
        {session && (
          <div
            className="flex flex-col"
            style={{ height: "420px" }}>
            {finished && (
              <div className="mx-4 mt-3 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-700">
                Resolved. Send a message to open a new ticket.
                {rating ? <p>Thank you for rating us {rating}/5.</p> : (
                  <div className="mt-2 flex flex-wrap items-center gap-2">Rate support
                    {[1, 2, 3, 4, 5].map((value) => <button key={value} type="button"
                      className="rounded border border-blue-300 p-1" onClick={async () => {
                        try {
                          await guest.post("/workspace/rating/" + session.ticketId, { guestToken: session.guestToken, rating: value });
                          setRating(value);
                        } catch {
                          setError("Rating unavailable or already submitted.");
                        }
                      }}>{value}★</button>)}
                  </div>
                )}
              </div>
            )}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
              {messages.map((msg, i) => (
                <div
                  key={msg._id || i}
                  className={`flex ${msg.sender === "customer" ? "justify-end" : "justify-start"}`}>
                  <div className="max-w-[90%] wrap-anywhere">
                    {msg.sender !== "customer" && (
                      <p className="text-xs text-slate-400 mb-1 px-1">
                        {msg.senderName}
                      </p>
                    )}
                    <div
                      className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        msg.sender === "customer"
                          ? "bg-blue-600 text-white rounded-br-sm"
                          : "app-card-soft rounded-bl-sm"
                      }`}>
                      {msg.content}
                      <Download file={msg.attachment} />
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="px-4 py-2"><FilePicker file={attachment} onChange={setAttachment} /></div>
            {offline && <p role="status" className="p-2">Reconnecting to chat…</p>}
            {error && <p role="alert" className="p-2 text-red-500">{error}</p>}
            <form
              onSubmit={sendMessage}
              className="border-t border-white/15 p-3 flex gap-2 bg-white">
              <input
                type="text"
                placeholder="Write a message..."
                value={message}
              maxLength={5000}
              disabled={loading}
                onChange={(e) => setMessage(e.target.value)}
                className="flex-1 min-w-0 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white/10 text-(--text-main)"
              />
              <button
                type="submit"
                disabled={loading || !message.trim()}
                className="app-btn-primary disabled:opacity-60 text-white px-4 py-2 rounded-xl text-sm font-semibold transition">
                Send
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
