import { Inbox, RefreshCw, Search } from "../components/icons";
import TicketInfo from "../components/TicketInfo";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { StatusBadge, PriorityDot } from "../components/StatusBadge";
import { timeAgo } from "../components/timeAgo";
import LoadingSpinner from "../components/LoadingSpinner";

export default function Tickets() {
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [searchText, setSearchText] = useState("");

  const [page, setPage] = useState(1);
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["tickets", statusFilter, categoryFilter, searchText, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page, search: searchText });
      if (statusFilter) params.append("status", statusFilter);
      if (categoryFilter) params.append("category", categoryFilter);
      const response = await api.get(`/tickets?${params.toString()}`);
      return { tickets: response.data, more: response.headers["x-has-more"] === "true" };
    },
    refetchInterval: 30000,
  });

  const filtered = data?.tickets || [];


  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Support Tickets</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {filtered.length} ticket{filtered.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className="app-card px-4 py-2 rounded-lg w-fit hover:text-blue-700 text-sm flex items-center gap-2 transition">
          <RefreshCw size={15}/> Refresh
        </button>
      </div>

      {/* Search + Filters */}
      <div className="ticket-filters app-card p-3 rounded-2xl flex flex-wrap gap-2 mb-5">
        <label className="relative flex-1 min-w-44"><Search size={16} className="absolute top-3 left-3 text-slate-500"/>
        <input
          type="text"
          placeholder="Search tickets" aria-label="Search tickets"
          value={searchText}
          onChange={(e) => { setPage(1); setSearchText(e.target.value); }}
          className="px-4 py-2 border border-slate-200 rounded-xl text-sm bg-white
                     focus:outline-none focus:ring-2 focus:ring-blue-500 w-full pl-10"
        /></label>

        {[
          {
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              ["", "All Statuses"],
              ["open", "Open"],
              ["in-progress", "In Progress"],
              ["resolved", "Resolved"],
              ["closed", "Closed"],
            ],
          },
          {
            value: categoryFilter,
            onChange: setCategoryFilter,
            options: [
              ["", "All Categories"],
              ["Billing", "Billing"],
              ["Shipping", "Shipping"],
              ["Technical", "Technical"],
              ["Complaint", "Complaint"],
              ["General", "General"],
            ],
          },
        ].map(({ value, onChange, options }, i) => (
          <select
            key={i} aria-label={options[0][1]}
            value={value}
            onChange={(e) => { setPage(1); onChange(e.target.value); }}
            className="px-4 py-2 border border-slate-200 rounded-xl text-sm bg-white
                       focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700">
            {options.map(([val, label]) => (
              <option
                key={val}
                value={val}>
                {label}
              </option>
            ))}
          </select>
        ))}
      </div>

      {isError && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-4">
          Tickets could not be loaded. Check your connection and refresh.
        </div>
      )}

      {/* Ticket List */}
      {isLoading ? <LoadingSpinner /> : filtered.length === 0 ? (
        <div className="app-card rounded-2xl px-5 py-16 text-center">
          <Inbox size={56} className="mx-auto mb-4 bg-blue-50 text-blue-600 p-3 rounded-2xl"/>
          <p className="text-(--text-main) font-semibold">{searchText || statusFilter || categoryFilter ? "No matching tickets" : "No tickets yet"}</p>
          <p className="text-(--text-muted) text-sm mt-1">
            {searchText || statusFilter || categoryFilter ? "Try a different search or filter." : "Incoming customer conversations will appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((ticket) => (
            <Link
              key={ticket._id}
              to={`/tickets/${ticket._id}`}
              className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 app-card rounded-2xl p-4
                         hover:border-blue-300 hover:shadow-sm transition-all duration-150 group">
              {/* Priority Dot */}
              <PriorityDot priority={ticket.priority} />

              {/* Content */}
              <div className="flex-1 min-w-0 w-full wrap-anywhere">
                <p className="font-semibold text-slate-900 text-sm truncate group-hover:text-blue-600 transition">
                  {ticket.subject}
                </p>
                <p className="text-slate-400 text-xs mt-0.5">
                  {ticket.customerName}
                  {ticket.customerEmail && ` · ${ticket.customerEmail}`}
                  {ticket.assignedTo &&
                    ` · Assigned: ${ticket.assignedTo.name}`}
                </p>
                <TicketInfo ticket={ticket} />
              </div>

              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:justify-end">
                <StatusBadge
                  value={ticket.category}
                  type="category"
                />
                <StatusBadge
                  value={ticket.status}
                  type="status"
                />
                <span className="text-slate-400 text-xs sm:w-16 sm:text-right">
                  {timeAgo(ticket.createdAt)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
      {(page > 1 || data?.more) && (
        <nav className="flex justify-center gap-4 mt-4">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page}</span>
          <button disabled={!data?.more} onClick={() => setPage(page + 1)}>Next</button>
        </nav>
      )}
    </div>
  );
}
