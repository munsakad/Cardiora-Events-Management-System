import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import EventsTable, { type OrganizerEvent } from "./EventsTable";
import { CalendarDays, DollarSign, QrCode, Ticket, PlusCircle, ScanLine } from "lucide-react";

export default async function OrganizerDashboard() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  const isApprovedOrganizer = session.user.role === "ADMIN" || (session.user.role === "ORGANIZER" && session.user.organizerStatus === "APPROVED");
  if (!isApprovedOrganizer) redirect("/organizer/apply");

  const events = await prisma.event.findMany({
    where: session.user.role === "ADMIN" ? {} : { organizerId: session.user.id },
    orderBy: { startsAt: "asc" },
  });

  const totalTicketsSold = events.reduce((sum, e) => sum + e.ticketsSold, 0);
  const totalRevenueCents = events.reduce((sum, e) => sum + e.ticketsSold * e.priceCents, 0);
  const publishedCount = events.filter((e) => e.status === "PUBLISHED").length;

  const money = (cents: number) => (cents / 100).toLocaleString(undefined, { style: "currency", currency: "USD" });

  const tableEvents: OrganizerEvent[] = events.map((e) => ({
    id: e.id,
    title: e.title,
    startsAt: e.startsAt.toISOString(),
    priceCents: e.priceCents,
    capacity: e.capacity,
    ticketsSold: e.ticketsSold,
    status: e.status,
  }));

  const stats = [
    { label: "Published events", value: publishedCount.toLocaleString(), icon: CalendarDays },
    { label: "Tickets sold", value: totalTicketsSold.toLocaleString(), icon: Ticket },
    { label: "Revenue", value: money(totalRevenueCents), icon: DollarSign },
  ];

  return (
    <div className="section py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">{session.user.role === "ADMIN" ? "All events" : "Your events"}</h1>
          <p className="mt-1 text-sm text-gray-600">Manage listings, track sales, and check people in.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/organizer/checkin" className="btn-outline">
            <ScanLine className="h-4 w-4" /> Scan check-in
          </Link>
          <Link href="/organizer/events/new" className="btn-secondary">
            <PlusCircle className="h-4 w-4" /> Create event
          </Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="card flex items-center gap-4">
            <span className="btn-icon h-11 w-11 bg-gold/15 text-navy">
              <s.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-bold leading-none text-navy">{s.value}</p>
              <p className="mt-1 text-xs font-semibold text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8">
        {events.length === 0 ? (
          <div className="card flex flex-col items-center gap-2 py-14 text-center">
            <QrCode className="h-8 w-8 text-gray-300" />
            <p className="font-bold text-navy">No events yet</p>
            <p className="text-sm text-gray-500">Create your first event to start selling tickets.</p>
            <Link href="/organizer/events/new" className="btn-primary btn-sm mt-2">
              <PlusCircle className="h-3.5 w-3.5" /> Create event
            </Link>
          </div>
        ) : (
          <EventsTable events={tableEvents} />
        )}
      </div>
    </div>
  );
}
