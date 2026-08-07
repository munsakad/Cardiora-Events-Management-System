import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import BuyButton from "./BuyButton";
import EventActions from "./EventActions";
import { CalendarDays, Clock, MapPin, ArrowLeft, AlertTriangle, Users, BadgeCheck } from "lucide-react";

export default async function EventDetailPage({ params }: { params: { id: string } }) {
  const event = await prisma.event.findUnique({
    where: { id: params.id },
    include: { organizer: { select: { name: true } } },
  });
  if (!event || event.status === "DRAFT") notFound();

  const money = (cents: number) => (cents === 0 ? "Free" : (cents / 100).toLocaleString(undefined, { style: "currency", currency: "USD" }));
  const spotsLeft = Math.max(event.capacity - event.ticketsSold, 0);
  const pctFull = Math.min(100, Math.round((event.ticketsSold / Math.max(event.capacity, 1)) * 100));
  const date = new Date(event.startsAt);
  const canBuy = event.status === "PUBLISHED" && spotsLeft > 0;

  return (
    <div>
      <div className="relative overflow-hidden bg-navy-gradient text-white">
        <div className="bg-hero-grid absolute inset-0 opacity-30 [background-size:22px_22px]" />
        <div className="section relative py-14">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-100/80 hover:text-gold">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to all events
          </Link>

          {event.status === "CANCELLED" && (
            <div className="mt-5 flex items-center gap-2 rounded-lg bg-danger/15 px-4 py-3 text-sm font-bold text-white ring-1 ring-danger/30">
              <AlertTriangle className="h-4 w-4 flex-shrink-0" /> This event has been cancelled.
            </div>
          )}

          <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-gold">
            <CalendarDays className="h-3.5 w-3.5" />
            {date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          </span>
          <h1 className="mt-3 max-w-2xl text-3xl font-bold sm:text-4xl">{event.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-blue-100/90">
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" /> {date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" /> {event.venue}
            </span>
            <span className="flex items-center gap-1.5">
              <BadgeCheck className="h-4 w-4" /> Hosted by {event.organizer.name}
            </span>
          </div>
        </div>
      </div>

      <div className="section grid grid-cols-1 gap-8 py-12 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-lg font-bold text-navy">About this event</h2>
            <p className="mt-3 whitespace-pre-wrap leading-relaxed text-ink">{event.description}</p>
          </div>

          <div className="card mt-5">
            <h2 className="text-lg font-bold text-navy">Location</h2>
            <p className="mt-2 flex items-center gap-2 text-sm text-gray-600">
              <MapPin className="h-4 w-4 flex-shrink-0 text-navy-light" /> {event.venue}
            </p>
          </div>
        </div>

        {/* Purchase card */}
        <div className="lg:col-span-1">
          <div className="card sticky top-24 space-y-5">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold text-navy">{money(event.priceCents)}</p>
                <p className="text-xs text-gray-500">per ticket</p>
              </div>
              {!canBuy && (
                <span className="badge bg-gray-200 text-gray-600">
                  {event.status === "CANCELLED" ? "Cancelled" : spotsLeft === 0 ? "Sold out" : "Unavailable"}
                </span>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-gray-500">
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> {spotsLeft} of {event.capacity} spots left
                </span>
                <span>{pctFull}% full</span>
              </div>
              <div className="progress-track mt-1.5">
                <div className="progress-fill" style={{ width: `${pctFull}%` }} />
              </div>
            </div>

            {canBuy ? <BuyButton eventId={event.id} /> : (
              <button disabled className="btn-primary w-full">
                {event.status === "CANCELLED" ? "Event cancelled" : "Sold out"}
              </button>
            )}

            <EventActions title={event.title} venue={event.venue} description={event.description} startsAt={event.startsAt.toISOString()} />

            <p className="border-t border-gray-100 pt-4 text-xs text-gray-500">
              You'll get a unique QR-code ticket in <Link href="/account" className="font-semibold text-navy-light hover:underline">My tickets</Link> right after checkout.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
