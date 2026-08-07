import { prisma } from "@/lib/prisma";
import Link from "next/link";
import EventBrowser, { type BrowserEvent } from "./EventBrowser";
import { CalendarCheck, QrCode, Rocket, ShieldCheck, Sparkles, TrendingUp, Ticket, Users2 } from "lucide-react";

export default async function HomePage() {
  const [events, publishedCount, soldAgg, organizerCount] = await Promise.all([
    prisma.event.findMany({
      where: { status: "PUBLISHED" },
      include: { organizer: { select: { name: true } } },
      orderBy: { startsAt: "asc" },
    }),
    prisma.event.count({ where: { status: "PUBLISHED" } }),
    prisma.event.aggregate({ _sum: { ticketsSold: true }, where: { status: "PUBLISHED" } }),
    prisma.user.count({ where: { organizerStatus: "APPROVED" } }),
  ]);

  const browserEvents: BrowserEvent[] = events.map((e) => ({
    id: e.id,
    title: e.title,
    venue: e.venue,
    startsAt: e.startsAt.toISOString(),
    priceCents: e.priceCents,
    capacity: e.capacity,
    ticketsSold: e.ticketsSold,
    organizerName: e.organizer.name,
  }));

  const stats = [
    { label: "Live events", value: publishedCount, icon: CalendarCheck },
    { label: "Tickets issued", value: soldAgg._sum.ticketsSold ?? 0, icon: Ticket },
    { label: "Active organizers", value: organizerCount, icon: Users2 },
  ];

  const steps = [
    {
      icon: Sparkles,
      title: "Discover",
      body: "Search and filter live events by date, price, or venue — find something worth showing up for.",
    },
    {
      icon: Rocket,
      title: "Book instantly",
      body: "Secure checkout for paid events, one click for free ones. Your ticket lands in your account right away.",
    },
    {
      icon: QrCode,
      title: "Walk in with a QR code",
      body: "Every ticket is a unique, single-use QR code — organizers scan you in at the door in seconds.",
    },
  ];

  return (
    <div>
      {/* Hero */}
      <div className="relative overflow-hidden bg-navy-gradient text-white">
        <div className="bg-hero-grid absolute inset-0 opacity-40 [background-size:22px_22px]" />
        <div className="section relative py-20 text-center sm:py-28">
          <span className="mx-auto flex w-fit items-center gap-1.5 rounded-full border border-gold/30 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-gold">
            <Sparkles className="h-3.5 w-3.5" /> QR check-in · Secure payments · Zero hassle
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Find your next event —<br className="hidden sm:block" /> or run your own.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-blue-100/90">
            Cardiora Events handles ticketing, payments, and door check-in so you can focus on the
            thing that actually matters: putting on a great event.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="#events" className="btn-primary">Browse events</Link>
            <Link href="/organizer/apply" className="btn bg-white/10 text-white ring-1 ring-white/25 backdrop-blur hover:bg-white/20 hover:-translate-y-0.5">
              Start selling tickets
            </Link>
          </div>
        </div>

        {/* Stat cards, floating over the hero/body seam */}
        <div className="section relative z-10 pb-0">
          <div className="mb-[-3.25rem] grid grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label} className="card flex items-center gap-4 !bg-white text-navy shadow-lift">
                <span className="btn-icon h-11 w-11 bg-gold/15 text-navy">
                  <s.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-2xl font-bold leading-none text-navy">{s.value.toLocaleString()}</p>
                  <p className="mt-1 text-xs font-semibold text-gray-500">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Event browser */}
      <div id="events" className="section scroll-mt-24 pb-16 pt-24">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-navy">Upcoming events</h2>
            <p className="mt-1 text-sm text-gray-500">Search, filter, and grab a spot before it's gone.</p>
          </div>
          <Link href="/organizer/apply" className="btn-outline btn-sm hidden sm:inline-flex">
            <Rocket className="h-3.5 w-3.5" /> List your event
          </Link>
        </div>
        <div className="mt-6">
          <EventBrowser events={browserEvents} />
        </div>
      </div>

      {/* How it works */}
      <div className="border-y border-gray-100 bg-white py-16">
        <div className="section">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-navy">How it works</h2>
            <p className="mt-1 text-sm text-gray-500">From browsing to walking in the door — three steps.</p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {steps.map((step, i) => (
              <div key={step.title} className="card relative">
                <span className="absolute -top-3 -left-3 flex h-8 w-8 items-center justify-center rounded-full bg-navy text-xs font-bold text-gold shadow-soft">
                  {i + 1}
                </span>
                <span className="btn-icon h-11 w-11 bg-navy/5 text-navy">
                  <step.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-bold text-navy">{step.title}</h3>
                <p className="mt-1.5 text-sm text-gray-600">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Organizer CTA */}
      <div className="section py-16">
        <div className="relative overflow-hidden rounded-2xl bg-navy-gradient px-8 py-12 text-center text-white sm:px-16">
          <div className="bg-hero-grid absolute inset-0 opacity-30 [background-size:22px_22px]" />
          <div className="relative">
            <span className="mx-auto flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-gold">
              <TrendingUp className="h-3.5 w-3.5" /> For organizers
            </span>
            <h2 className="mt-4 text-2xl font-bold sm:text-3xl">Ready to sell your first ticket?</h2>
            <p className="mx-auto mt-2 max-w-lg text-blue-100/90">
              Publish an event in minutes, take payments securely with Stripe, and check attendees in
              with a QR scan — no spreadsheets required.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link href="/organizer/apply" className="btn-primary">
                <Rocket className="h-4 w-4" /> Apply to become an organizer
              </Link>
              <Link href="/organizer/checkin" className="btn bg-white/10 text-white ring-1 ring-white/25 hover:bg-white/20">
                <ShieldCheck className="h-4 w-4" /> See the check-in scanner
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
