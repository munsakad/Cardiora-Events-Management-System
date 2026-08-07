import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireApprovedOrganizer, authErrorResponse } from "@/lib/authorize";
import { z } from "zod";

// Public — anyone can browse published events, no auth required.
export async function GET() {
  const events = await prisma.event.findMany({
    where: { status: "PUBLISHED" },
    include: { organizer: { select: { name: true } } },
    orderBy: { startsAt: "asc" },
  });
  return Response.json(events);
}

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  venue: z.string().min(1),
  startsAt: z.string(),
  priceCents: z.number().int().min(0),
  capacity: z.number().int().positive(),
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const user = requireApprovedOrganizer(session);

    const body = createSchema.parse(await req.json());
    const event = await prisma.event.create({
      data: {
        organizerId: user.id,
        title: body.title,
        description: body.description,
        venue: body.venue,
        startsAt: new Date(body.startsAt),
        priceCents: body.priceCents,
        capacity: body.capacity,
      },
    });
    return Response.json(event, { status: 201 });
  } catch (err: any) {
    if (err?.issues) return Response.json({ error: "Invalid input", details: err.issues }, { status: 400 });
    return authErrorResponse(err);
  }
}
