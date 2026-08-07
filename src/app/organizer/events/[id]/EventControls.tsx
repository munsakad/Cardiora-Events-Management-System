"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function EventControls({ event }: { event: { id: string; status: string; ticketsSold: number } }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function setStatus(status: "PUBLISHED" | "DRAFT" | "CANCELLED") {
    if (status === "CANCELLED" && !confirm("Cancel this event? Ticket holders will see it as cancelled.")) return;
    setLoading(status);
    const res = await fetch(`/api/events/${event.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setLoading(null);
    if (res.ok) router.refresh();
  }

  const busy = (s: string) => loading === s;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <span className={`badge ${event.status === "PUBLISHED" ? "bg-ok/10 text-ok" : event.status === "CANCELLED" ? "bg-danger/10 text-danger" : "bg-gray-200 text-gray-600"}`}>
        {event.status}
      </span>
      {event.status === "DRAFT" && (
        <button disabled={!!loading} onClick={() => setStatus("PUBLISHED")} className="btn-secondary btn-sm">
          {busy("PUBLISHED") ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Publish
        </button>
      )}
      {event.status === "PUBLISHED" && (
        <button disabled={!!loading} onClick={() => setStatus("DRAFT")} className="btn-outline btn-sm">
          {busy("DRAFT") ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Unpublish
        </button>
      )}
      {event.status !== "CANCELLED" && (
        <button disabled={!!loading} onClick={() => setStatus("CANCELLED")} className="btn-danger btn-sm">
          {busy("CANCELLED") ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Cancel event
        </button>
      )}
    </div>
  );
}
