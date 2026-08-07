"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, CalendarClock, Download, CheckCircle2, Clock3, Ticket as TicketIcon } from "lucide-react";

export type AccountTicket = {
  id: string;
  qr: string;
  checkedInAt: string | null;
  event: { id: string; title: string; venue: string; startsAt: string };
};

type Tab = "upcoming" | "past" | "all";

export default function TicketList({ tickets }: { tickets: AccountTicket[] }) {
  const [tab, setTab] = useState<Tab>("upcoming");
  const now = Date.now();

  const filtered = useMemo(() => {
    if (tab === "all") return tickets;
    return tickets.filter((t) => {
      const isPast = new Date(t.event.startsAt).getTime() < now;
      return tab === "past" ? isPast : !isPast;
    });
  }, [tickets, tab, now]);

  const counts = {
    upcoming: tickets.filter((t) => new Date(t.event.startsAt).getTime() >= now).length,
    past: tickets.filter((t) => new Date(t.event.startsAt).getTime() < now).length,
    all: tickets.length,
  };

  const tabs: { value: Tab; label: string }[] = [
    { value: "upcoming", label: `Upcoming (${counts.upcoming})` },
    { value: "past", label: `Past (${counts.past})` },
    { value: "all", label: `All (${counts.all})` },
  ];

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t.value} onClick={() => setTab(t.value)} className={`pill ${tab === t.value ? "pill-active" : ""}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-4">
        {filtered.map((t) => {
          const date = new Date(t.event.startsAt);
          return (
            <div key={t.id} className="card flex flex-col gap-5 !p-0 overflow-hidden sm:flex-row">
              <div className="flex items-center justify-center bg-navy-gradient p-6 sm:w-48">
                <img src={t.qr} alt="Ticket QR code" className="h-32 w-32 rounded-lg bg-white p-1.5 shadow-soft" />
              </div>

              <div className="flex flex-1 flex-col justify-center gap-2 p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link href={`/events/${t.event.id}`} className="font-bold text-navy hover:underline">
                      {t.event.title}
                    </Link>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-600">
                      <MapPin className="h-3.5 w-3.5 flex-shrink-0" /> {t.event.venue}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-600">
                      <CalendarClock className="h-3.5 w-3.5 flex-shrink-0" />
                      {date.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                    </p>
                  </div>
                  <span className={`badge ${t.checkedInAt ? "bg-gray-200 text-gray-600" : "bg-ok/10 text-ok"}`}>
                    {t.checkedInAt ? <CheckCircle2 className="h-3 w-3" /> : <Clock3 className="h-3 w-3" />}
                    {t.checkedInAt ? "Checked in" : "Valid — not yet used"}
                  </span>
                </div>

                <div className="mt-1 flex gap-2">
                  <a href={t.qr} download={`ticket-${t.id}.png`} className="btn-outline btn-sm">
                    <Download className="h-3.5 w-3.5" /> Save QR
                  </a>
                  <Link href={`/events/${t.event.id}`} className="btn-ghost btn-sm">
                    View event
                  </Link>
                </div>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="card flex flex-col items-center gap-2 py-14 text-center">
            <TicketIcon className="h-8 w-8 text-gray-300" />
            <p className="font-bold text-navy">Nothing here yet</p>
            <p className="text-sm text-gray-500">
              {tab === "past" ? "Tickets for events that already happened will show up here." : "Go find something worth going to."}
            </p>
            <Link href="/" className="btn-primary btn-sm mt-2">Browse events</Link>
          </div>
        )}
      </div>
    </div>
  );
}
