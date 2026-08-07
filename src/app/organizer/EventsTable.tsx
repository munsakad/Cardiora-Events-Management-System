"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowUpRight } from "lucide-react";

export type OrganizerEvent = {
  id: string;
  title: string;
  startsAt: string;
  priceCents: number;
  capacity: number;
  ticketsSold: number;
  status: string;
};

const money = (cents: number) => (cents === 0 ? "Free" : (cents / 100).toLocaleString(undefined, { style: "currency", currency: "USD" }));

const statusBadge = (status: string) =>
  status === "PUBLISHED" ? "bg-ok/10 text-ok" : status === "CANCELLED" ? "bg-danger/10 text-danger" : "bg-gray-200 text-gray-600";

export default function EventsTable({ events }: { events: OrganizerEvent[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string>("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((e) => {
      const matchesQuery = !q || e.title.toLowerCase().includes(q);
      const matchesStatus = status === "ALL" || e.status === status;
      return matchesQuery && matchesStatus;
    });
  }, [events, query, status]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search events…" className="input !pl-10" />
        </div>
        <div className="flex gap-2">
          {["ALL", "PUBLISHED", "DRAFT", "CANCELLED"].map((s) => (
            <button key={s} onClick={() => setStatus(s)} className={`pill ${status === s ? "pill-active" : ""}`}>
              {s === "ALL" ? "All" : s[0] + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 card !p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-paper text-left text-xs font-bold uppercase tracking-wide text-navy">
              <tr>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Sold</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => {
                const pct = Math.min(100, Math.round((e.ticketsSold / Math.max(e.capacity, 1)) * 100));
                return (
                  <tr key={e.id} className="border-t border-gray-100 hover:bg-paper/60">
                    <td className="px-4 py-3 font-semibold text-navy">{e.title}</td>
                    <td className="px-4 py-3 text-gray-600">{new Date(e.startsAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-gray-600">{money(e.priceCents)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">{e.ticketsSold}/{e.capacity}</span>
                        <div className="progress-track w-16">
                          <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${statusBadge(e.status)}`}>{e.status}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/organizer/events/${e.id}`} className="inline-flex items-center gap-1 font-bold text-navy-light hover:underline">
                        Manage <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-gray-500">No events match your filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
