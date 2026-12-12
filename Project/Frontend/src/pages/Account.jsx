import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import api from "../api/axios";
import useAuthStore from "../store/authStore";

export default function Account() {
  const client = useQueryClient();
  const params = new URLSearchParams(window.location.hash.slice(1));
  const token = params.get("token");
  const purpose = params.get("purpose");
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const logout = useAuthStore((state) => state.logout);
  const title = !token ? "Send reset link" : purpose === "reset" ? "Reset password" : "Verify email";
  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    try {
      const { data } = await api.post(token ? "/account/confirm" : "/account/forgot", { ...fields, token, purpose });
      if (purpose === "reset") {
        client.clear();
        logout();
      }
      setStatus(data.message);
      setDone(true);
      window.history.replaceState(null, "", "/account");
    } catch (error) {
      setStatus(error.response?.data?.message || "Try again later.");
    } finally {
      setBusy(false);
    }
  }
  return <main className="min-h-screen grid place-items-center p-5">
    <section className="app-card w-full max-w-sm p-6 rounded-2xl space-y-5">
      <h1 className="text-xl font-semibold">HelpDesk account</h1>
      {!done && <form className="space-y-4" onSubmit={submit}>
        {!token && <input className="w-full app-card-soft rounded-xl p-3" name="email" type="email" placeholder="Work email" required />}
        {purpose === "reset" && <input className="w-full app-card-soft rounded-xl p-3" name="password" type="password" placeholder="New password" minLength={8} required />}
        <button disabled={busy} className="app-btn-primary text-white w-full p-3 rounded-xl">{title}</button>
      </form>}
      <p role="status">{status}</p>
      <Link className="underline" to="/login">Back to sign in</Link>
    </section>
  </main>;
}
