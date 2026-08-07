import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PartyPopper, Ticket, Home } from "lucide-react";

export default async function CheckoutSuccessPage({ searchParams }: { searchParams: { order?: string } }) {
  const order = searchParams.order
    ? await prisma.order.findUnique({ where: { id: searchParams.order }, include: { ticket: true, event: true } })
    : null;

  // Right after a free-event purchase the ticket is minted synchronously, but
  // for paid events the ticket appears once Stripe's webhook lands — which
  // can be a beat behind this redirect, so we handle "not minted yet" too.
  const pending = order && order.status === "PENDING";

  return (
    <div className="mx-auto max-w-md px-6 py-16 text-center">
      <div className="card">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold/15">
          <PartyPopper className="h-8 w-8 text-gold-dark" />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-navy">
          {pending ? "Payment received" : "You're in!"}
        </h1>
        <p className="mt-2 text-gray-600">
          {pending
            ? "We're finalizing your ticket — refresh My Tickets in a moment."
            : `Your ticket for ${order?.event.title ?? "the event"} is ready.`}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/account" className="btn-primary">
            <Ticket className="h-4 w-4" /> View my tickets
          </Link>
          <Link href="/" className="btn-outline">
            <Home className="h-4 w-4" /> Browse more events
          </Link>
        </div>
      </div>
    </div>
  );
}
