import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireEventOwnerOrAdmin, authErrorResponse } from "@/lib/authorize";
import { z } from "zod";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const event = await prisma.event.findUnique({
    where: { id: params.id },
    include: { organizer: { select: { name: true } } },
  });
  if (!event) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(event);
}

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  venue: z.string().min(1).optional(),
  startsAt: z.string().optional(),
  priceCents: z.number().int().min(0).optional(),
  capacity: z.number().int().positive().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "CANCELLED"]).optional(),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    const existing = await prisma.event.findUnique({ where: { id: params.id } });
    if (!existing) return Response.json({ error: "Not found" }, { status: 404 });
    requireEventOwnerOrAdmin(session, existing.organizerId);

    const body = updateSchema.parse(await req.json());
    if (body.capacity !== undefined && body.capacity < existing.ticketsSold) {
      return Response.json({ error: "Capacity can't be less than tickets already sold" }, { status: 400 });
    }
    const data: any = { ...body };
    if (body.startsAt) data.startsAt = new Date(body.startsAt);

    const event = await prisma.event.update({ where: { id: params.id }, data });
    return Response.json(event);
  } catch (err: any) {
    if (err?.issues) return Response.json({ error: "Invalid input" }, { status: 400 });
    return authErrorResponse(err);
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    const existing = await prisma.event.findUnique({ where: { id: params.id } });
    if (!existing) return Response.json({ error: "Not found" }, { status: 404 });
    requireEventOwnerOrAdmin(session, existing.organizerId);

    if (existing.ticketsSold > 0) {
      // Never hard-delete an event that already sold tickets — cancel instead,
      // so ticket holders and order history stay intact.
      await prisma.event.update({ where: { id: params.id }, data: { status: "CANCELLED" } });
      return Response.json({ ok: true, cancelled: true });
    }
    await prisma.event.delete({ where: { id: params.id } });
    return Response.json({ ok: true });
  } catch (err) {
    return authErrorResponse(err);
  }
}
