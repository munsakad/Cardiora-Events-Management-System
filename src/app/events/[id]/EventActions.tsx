"use client";

import { useState } from "react";
import { Share2, CalendarPlus, Check } from "lucide-react";

type Props = {
  title: string;
  venue: string;
  description: string;
  startsAt: string; // ISO
};

function toIcsDate(d: Date) {
  return d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

export default function EventActions({ title, venue, description, startsAt }: Props) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* user cancelled — fall through to clipboard */
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function addToCalendar() {
    const start = new Date(startsAt);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "BEGIN:VEVENT",
      `UID:${crypto.randomUUID()}`,
      `DTSTAMP:${toIcsDate(new Date())}`,
      `DTSTART:${toIcsDate(start)}`,
      `DTEND:${toIcsDate(end)}`,
      `SUMMARY:${title.replace(/\n/g, " ")}`,
      `LOCATION:${venue.replace(/\n/g, " ")}`,
      `DESCRIPTION:${description.replace(/\n/g, "\\n")}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.ics`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <div className="flex gap-2">
      <button onClick={addToCalendar} className="btn-outline btn-sm flex-1">
        <CalendarPlus className="h-3.5 w-3.5" /> Add to calendar
      </button>
      <button onClick={share} className="btn-outline btn-sm flex-1">
        {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
        {copied ? "Link copied" : "Share"}
      </button>
    </div>
  );
}
