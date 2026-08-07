import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import EventControls from "./EventControls";
import { ScanLine, Users, DollarSign, Ticket } from "lucide-react";

export default async function ManageEventPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const event = await prisma.event.findUnique({
    where: { id: params.id },
    include: { tickets: { include: { user: { select: { name: true, email: true } } }, orderBy: { createdAt: "asc" } } },
  });
  if (!event) notFound();
  if (event.organizerId !== session.user.id && session.user.role !== "ADMIN") redirect("/organizer");

  const money = (cents: number) => (cents === 0 ? "Free" : (cents / 100).toLocaleString(undefined, { style: "currency", currency: "USD" }));
  const checkedInCount = event.tickets.filter((t) => t.checkedInAt).length;
  const revenue = event.ticketsSold * event.priceCents;

  const stats = [
    { label: "Tickets sold", value: `${event.ticketsSold}/${event.capacity}`, icon: Ticket },
    { label: "Checked in", value: `${checkedInCount}/${event.tickets.length}`, icon: Users },
    { label: "Revenue", value: money(revenue), icon: DollarSign },
  ];

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">{event.title}</h1>
          <p className="text-sm text-gray-600">{event.venue} · {new Date(event.startsAt).toLocaleString()}</p>
          <EventControls event={{ id: event.id, status: event.status, ticketsSold: event.ticketsSold }} />
        </div>
        <Link href="/organizer/checkin" className="btn-outline">
          <ScanLine className="h-4 w-4" /> Scan check-in
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="card flex items-center gap-4">
            <span className="btn-icon h-11 w-11 bg-gold/15 text-navy">
              <s.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xl font-bold leading-none text-navy">{s.value}</p>
              <p className="mt-1 text-xs font-semibold text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-bold text-navy">Attendees ({event.tickets.length})</h2>
        <div className="mt-3 card !p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-paper text-left text-xs font-bold uppercase tracking-wide text-navy">
                <tr>
                  <th className="px-4 py-2">Name</th>
                  <th className="px-4 py-2">Email</th>
                  <th className="px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {event.tickets.map((t) => (
                  <tr key={t.id} className="border-t border-gray-100">
                    <td className="px-4 py-2 text-navy">{t.user.name}</td>
                    <td className="px-4 py-2 text-gray-600">{t.user.email}</td>
                    <td className="px-4 py-2">
                      <span className={`badge ${t.checkedInAt ? "bg-ok/10 text-ok" : "bg-gray-200 text-gray-600"}`}>
                        {t.checkedInAt ? "Checked in" : "Not yet"}
                      </span>
                    </td>
                  </tr>
                ))}
                {event.tickets.length === 0 && (
                  <tr><td colSpan={3} className="px-4 py-6 text-center text-gray-500">No tickets sold yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
