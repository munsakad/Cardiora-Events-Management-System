"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, Loader2, DollarSign, Users } from "lucide-react";

export default function NewEventPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    description: "",
    venue: "",
    startsAt: "",
    price: "0",
    capacity: "50",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        description: form.description,
        venue: form.venue,
        startsAt: new Date(form.startsAt).toISOString(),
        priceCents: Math.round(Number(form.price) * 100),
        capacity: Number(form.capacity),
      }),
    });
    setLoading(false);
    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? "Could not create event");
      return;
    }
    const event = await res.json();
    router.push(`/organizer/events/${event.id}`);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-lg px-6 py-12">
      <div className="flex items-center gap-3">
        <span className="btn-icon h-11 w-11 bg-navy/5 text-navy">
          <CalendarPlus className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-navy">Create an event</h1>
          <p className="text-sm text-gray-600">It'll save as a draft — publish it when you're ready.</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="card mt-6 space-y-4">
        <div>
          <label className="label">Title</label>
          <input required className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Downtown Jazz Night" />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea required rows={4} className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What should attendees expect?" />
        </div>
        <div>
          <label className="label">Venue</label>
          <input required className="input" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="Address or venue name" />
        </div>
        <div>
          <label className="label">Date &amp; time</label>
          <input required type="datetime-local" className="input" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Ticket price (USD)</label>
            <div className="relative">
              <DollarSign className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input required type="number" min={0} step="0.01" className="input !pl-9" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
            <p className="mt-1 text-[11px] text-gray-400">0 = free event</p>
          </div>
          <div>
            <label className="label">Capacity</label>
            <div className="relative">
              <Users className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input required type="number" min={1} className="input !pl-9" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
            </div>
          </div>
        </div>
        {error && <p className="text-sm font-semibold text-danger">{error}</p>}
        <button type="submit" disabled={loading} className="btn-secondary w-full">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarPlus className="h-4 w-4" />}
          {loading ? "Creating…" : "Create event"}
        </button>
      </form>
    </div>
  );
}
