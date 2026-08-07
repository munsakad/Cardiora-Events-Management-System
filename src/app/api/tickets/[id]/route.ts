import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireAuth, authErrorResponse, ForbiddenError } from "@/lib/authorize";
import { ticketCodeToQrDataUrl } from "@/lib/ticketCode";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    const user = requireAuth(session);

    const ticket = await prisma.ticket.findUnique({
      where: { id: params.id },
      include: { event: true },
    });
    if (!ticket) return Response.json({ error: "Not found" }, { status: 404 });

    const isOwner = ticket.userId === user.id;
    const isEventOrganizer = ticket.event.organizerId === user.id;
    if (!isOwner && !isEventOrganizer && user.role !== "ADMIN") {
      throw new ForbiddenError("You can't view this ticket");
    }

    const qr = await ticketCodeToQrDataUrl(ticket.code);
    return Response.json({ ...ticket, qr });
  } catch (err) {
    return authErrorResponse(err);
  }
}
