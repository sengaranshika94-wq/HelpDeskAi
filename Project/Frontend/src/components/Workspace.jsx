import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../api/axios";

function duration(ms) {
  if (ms == null) return "—";
  return ms < 60000 ? Math.round(ms / 1000) + " sec" : Math.round(ms / 60000) + " min";
}

export default function Workspace({ users }) {
  const client = useQueryClient();
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const { data, isError } = useQuery({
    queryKey: ["workspace"], queryFn: async () => (await api.get("/workspace")).data,
    refetchInterval: 30000,
  });
  async function save(action, message) {
    setBusy(true);
    try {
      await action();
      await client.invalidateQueries({ queryKey: ["workspace"] });
      setFeedback(message);
    } catch (error) {
      setFeedback(error.response?.data?.message || "Could not save changes.");
    } finally {
      setBusy(false);
    }
  }
  if (!data) return <p>{isError ? "Unable to load reports." : "Loading…"}</p>;
  const metrics = [
    ["First human reply", duration(data.responseMs)], ["Time to resolve", duration(data.resolutionMs)],
    ["Escalated tickets", data.escalations || 0], ["Negative sentiment", data.negative || 0],
    ["Customer rating", data.responses ? data.rating.toFixed(1) + " / 5 (" + data.responses + ")" : "No ratings yet"],
  ];
  return <div className="space-y-5">
    <section className="app-card rounded-2xl p-5">
      <h2 className="text-lg font-semibold">All-time performance</h2>
      <dl className="grid grid-cols-2 lg:grid-cols-5 gap-3 my-5">
        {metrics.map(([label, value]) => <div key={label} className="app-card-soft p-3 rounded-xl">
          <dt className="text-xs text-(--text-muted)">{label}</dt><dd className="text-xl font-semibold tracking-tight mt-2">{value}</dd>
        </div>)}
      </dl>
      <div className="overflow-x-auto"><table className="text-left text-sm w-full min-w-96">
        <thead><tr><th>First responder</th><th>Tickets</th><th>Avg. reply time</th><th>Rating</th></tr></thead>
        <tbody>{data.team.map((row) => <tr key={row._id}>
          <td className="py-3">{users.find((user) => user._id === row._id)?.name || "Former staff"}</td>
          <td>{row.count}</td><td>{duration(row.responseMs)}</td><td>{row.rating?.toFixed(1) || "—"}</td>
        </tr>)}</tbody>
      </table></div>
    </section>
    <p role="status">{feedback}</p>
    <section className="grid lg:grid-cols-2 gap-4">
      <form className="app-card p-5 rounded-2xl space-y-3" onSubmit={(event) => {
        event.preventDefault();
        const minutes = Number(event.currentTarget.minutes.value);
        save(() => api.patch("/workspace/sla", { minutes }), "Response target saved.");
      }}>
        <h2 className="font-semibold">First reply target</h2>
        <p className="text-sm text-(--text-muted)">New tickets go to an admin as urgent if staff miss this deadline.</p>
        <label className="block">Minutes
          <input name="minutes" type="number" min="1" max="43200" required defaultValue={data.slaMinutes}
            className="app-card-soft ml-3 p-2 rounded-lg w-24" />
        </label>
        <button className="app-btn-primary rounded-xl text-white px-4 py-2" disabled={busy}>Save target</button>
      </form>
      <section className="app-card rounded-2xl p-5 space-y-3">
        <h2 className="font-semibold">Knowledge base</h2>
        <p className="text-sm text-(--text-muted)">Upload public support information for AI answers. Use TXT or Markdown, up to 100,000 characters per file.</p>
        <input type="file" accept=".txt,.md" disabled={busy} className="w-full text-sm file:underline file:mr-2" onChange={(event) => {
          const file = event.target.files[0];
          event.target.value = "";
          if (!file) return;
          if (file.size > 400000) return setFeedback("File too large.");
          save(async () => api.post("/workspace/articles", { title: file.name, text: await file.text() }), "Document uploaded.");
        }} />
        {data.articles.map((item) => <div key={item._id} className="flex gap-2 justify-between text-sm">
          <span className="truncate">{item.title}</span>
          <button disabled={busy} className="underline" onClick={() => save(() => api.delete("/workspace/articles/" + item._id), "Document removed.")}>Remove</button>
        </div>)}
      </section>
    </section>
  </div>;
}
