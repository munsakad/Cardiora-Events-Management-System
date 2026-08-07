import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ticketCodeToQrDataUrl } from "@/lib/ticketCode";
import TicketList from "./TicketList";
import { QrCode } from "lucide-react";

export default async function AccountPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const tickets = await prisma.ticket.findMany({
    where: { userId: session.user.id },
    include: { event: true },
    orderBy: { createdAt: "desc" },
  });

  const withQr = await Promise.all(
    tickets.map(async (t) => ({
      id: t.id,
      qr: await ticketCodeToQrDataUrl(t.code),
      checkedInAt: t.checkedInAt ? t.checkedInAt.toISOString() : null,
      event: { id: t.event.id, title: t.event.title, venue: t.event.venue, startsAt: t.event.startsAt.toISOString() },
    }))
  );

  return (
    <div className="section py-12">
      <div className="flex items-center gap-3">
        <span className="btn-icon h-11 w-11 bg-navy/5 text-navy">
          <QrCode className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-navy">My tickets</h1>
          <p className="text-sm text-gray-600">Show the QR code at check-in. Each one only works once.</p>
        </div>
      </div>

      <div className="mt-6 max-w-3xl">
        <TicketList tickets={withQr} />
      </div>
    </div>
  );
}
