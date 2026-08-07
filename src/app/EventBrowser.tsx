"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, MapPin, CalendarDays, Users, SlidersHorizontal } from "lucide-react";

export type BrowserEvent = {
  id: string;
  title: string;
  venue: string;
  startsAt: string; // ISO
  priceCents: number;
  capacity: number;
  ticketsSold: number;
  organizerName: string;
};

const money = (cents: number) =>
  cents === 0 ? "Free" : (cents / 100).toLocaleString(undefined, { style: "currency", currency: "USD" });

type Filter = "all" | "free" | "paid" | "soon";
type Sort = "date" | "price" | "popularity";

export default function EventBrowser({ events }: { events: BrowserEvent[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("date");

  const filtered = useMemo(() => {
    const now = Date.now();
    const soonCutoff = now + 7 * 24 * 60 * 60 * 1000;

    let list = events.filter((e) => {
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q || e.title.toLowerCase().includes(q) || e.venue.toLowerCase().includes(q) || e.organizerName.toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (filter === "free") return e.priceCents === 0;
      if (filter === "paid") return e.priceCents > 0;
      if (filter === "soon") return new Date(e.startsAt).getTime() <= soonCutoff;
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sort === "price") return a.priceCents - b.priceCents;
      if (sort === "popularity") return b.ticketsSold / Math.max(b.capacity, 1) - a.ticketsSold / Math.max(a.capacity, 1);
      return new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime();
    });

    return list;
  }, [events, query, filter, sort]);

  const filterOptions: { value: Filter; label: string }[] = [
    { value: "all", label: "All events" },
    { value: "soon", label: "This week" },
    { value: "free", label: "Free" },
    { value: "paid", label: "Paid" },
  ];

  return (
    <div>
      {/* Search + sort bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by event, venue, or organizer…"
            className="input !pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 flex-shrink-0 text-gray-400" />
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="input !w-auto cursor-pointer text-sm">
            <option value="date">Soonest first</option>
            <option value="price">Price: low to high</option>
            <option value="popularity">Most popular</option>
          </select>
        </div>
      </div>

      {/* Filter pills */}
      <div className="mt-4 flex flex-wrap gap-2">
        {filterOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setFilter(opt.value)}
            className={`pill ${filter === opt.value ? "pill-active" : ""}`}
          >
            {opt.label}
          </button>
        ))}
        <span className="ml-auto self-center text-xs font-semibold text-gray-500">
          {filtered.length} event{filtered.length === 1 ? "" : "s"}
        </span>
      </div>

      {/* Results */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((e, i) => {
          const spotsLeft = Math.max(e.capacity - e.ticketsSold, 0);
          const pctFull = Math.min(100, Math.round((e.ticketsSold / Math.max(e.capacity, 1)) * 100));
          const date = new Date(e.startsAt);
          const soldOut = spotsLeft === 0;

          return (
            <Link
              key={e.id}
              href={`/events/${e.id}`}
              style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
              className="card card-hover group block animate-fade-up !p-0 overflow-hidden"
            >
              <div className="flex items-center justify-between bg-navy-gradient px-5 py-4 text-white">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gold">
                    {date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
                  </p>
                  <p className="text-xs text-blue-100/80">
                    {date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
                  </p>
                </div>
                <span className={`badge ${e.priceCents === 0 ? "bg-white/15 text-white" : "bg-gold text-navy"}`}>
                  {money(e.priceCents)}
                </span>
              </div>

              <div className="p-5">
                <h3 className="text-lg font-bold text-navy transition-colors group-hover:text-navy-light">{e.title}</h3>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-gray-600">
                  <MapPin className="h-3.5 w-3.5 flex-shrink-0" /> {e.venue}
                </p>
                <p className="mt-1 text-xs text-gray-500">Hosted by {e.organizerName}</p>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-gray-500">
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {soldOut ? "Sold out" : `${spotsLeft} spots left`}
                    </span>
                    <span>{pctFull}% full</span>
                  </div>
                  <div className="progress-track mt-1.5">
                    <div className="progress-fill" style={{ width: `${pctFull}%` }} />
                  </div>
                </div>
              </div>
            </Link>
          );
        })}

        {filtered.length === 0 && (
          <div className="col-span-full card flex flex-col items-center gap-2 py-14 text-center">
            <CalendarDays className="h-8 w-8 text-gray-300" />
            <p className="font-bold text-navy">No events match your search</p>
            <p className="text-sm text-gray-500">Try a different keyword or clear your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
