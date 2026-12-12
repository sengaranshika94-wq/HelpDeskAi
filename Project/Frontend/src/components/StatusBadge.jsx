const colors = {
  status: {
    open: "bg-yellow-100 text-yellow-700 border-yellow-200",
    "in-progress": "bg-blue-100 text-blue-700 border-blue-200",
    resolved: "bg-green-100 text-green-700 border-green-200",
    closed: "bg-slate-100 text-slate-600 border-slate-200",
  },
  category: {
    Billing: "bg-purple-100 text-purple-700 border-purple-200",
    Shipping: "bg-cyan-100 text-cyan-700 border-cyan-200",
    Technical: "bg-orange-100 text-orange-700 border-orange-200",
    Complaint: "bg-red-100 text-red-700 border-red-200",
    General: "bg-slate-100 text-slate-700 border-slate-200",
  },
  priority: {
    urgent: "bg-red-500",
    high: "bg-orange-500",
    medium: "bg-yellow-500",
    low: "bg-green-500",
  },
};

export function StatusBadge({ value, type = "status" }) {
  const colorClass =
    colors[type]?.[value] || "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span
      className={`text-xs font-medium capitalize px-2.5 py-1 rounded-full border ${colorClass}`}
    >
      {value}
    </span>
  );
}

export function PriorityDot({ priority }) {
  return (
    <div
      title={priority + " priority"} className={`w-2.5 h-2.5 rounded-full shrink-0 ${colors.priority[priority] || "bg-slate-400"}`}
    />
  );
}
