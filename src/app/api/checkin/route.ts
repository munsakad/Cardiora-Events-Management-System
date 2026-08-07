import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireAuth, authErrorResponse, ForbiddenError } from "@/lib/authorize";
import { verifyTicketCode } from "@/lib/ticketCode";
import { z } from "zod";

const schema = z.object({ code: z.string().min(1) });

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const user = requireAuth(session);
    const { code } = schema.parse(await req.json());

    // 1. Verify the signature first — cheap, and rejects forged/garbled
    // codes before we even touch the database.
    const { valid, ticketId } = verifyTicketCode(code);
    if (!valid || !ticketId) {
      return Response.json({ status: "INVALID", message: "Not a recognized ticket code" }, { status: 400 });
    }

    const ticket = await prisma.ticket.findUnique({ where: { id: ticketId }, include: { event: true, user: true } });
    if (!ticket) {
      return Response.json({ status: "INVALID", message: "Ticket not found" }, { status: 404 });
    }

    // 2. Only that event's organizer (or an admin) can check people in —
    // an organizer for a different event can't scan this ticket.
    if (ticket.event.organizerId !== user.id && user.role !== "ADMIN") {
      throw new ForbiddenError("You don't manage this event");
    }

    if (ticket.checkedInAt) {
      return Response.json(
        { status: "ALREADY_USED", message: `Already checked in at ${ticket.checkedInAt.toISOString()}`, attendee: ticket.user.name },
        { status: 409 }
      );
    }

    // 3. Atomic conditional update: only succeeds if checkedInAt is still
    // NULL, so two simultaneous scans of the same ticket can't both "win".
    const result = await prisma.ticket.updateMany({
      where: { id: ticket.id, checkedInAt: null },
      data: { checkedInAt: new Date(), checkedInBy: user.id },
    });
    if (result.count === 0) {
      return Response.json({ status: "ALREADY_USED", message: "Already checked in", attendee: ticket.user.name }, { status: 409 });
    }

    return Response.json({ status: "OK", attendee: ticket.user.name, event: ticket.event.title });
  } catch (err: any) {
    if (err?.issues) return Response.json({ error: "Invalid input" }, { status: 400 });
    return authErrorResponse(err);
  }
}
