export default function TicketInfo({ ticket }) {
  const pending = !ticket.firstReplyAt && ["open", "in-progress"].includes(ticket.status);
  const details = [
    ticket.channel === "email" && "Email",
    ticket.language !== "Auto" && ticket.language,
    ticket.sentiment && ticket.sentiment + " sentiment",
    ticket.escalatedAt && "Escalated",
    pending && ticket.dueAt && "Reply by " + new Date(ticket.dueAt).toLocaleString(),
    ticket.rating && ticket.rating + "/5 stars",
  ].filter(Boolean);
  return details.length ? <p className="mt-2 text-xs text-(--text-muted)">{details.join(" · ")}</p> : null;
}
