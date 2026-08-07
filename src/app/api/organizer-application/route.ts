import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireAdmin, authErrorResponse, ForbiddenError } from "@/lib/authorize";
import { z } from "zod";

// Admin: list pending applications.
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    requireAdmin(session);
    const applicants = await prisma.user.findMany({
      where: { organizerStatus: "PENDING" },
      select: { id: true, name: true, email: true, organizerPitch: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    });
    return Response.json(applicants);
  } catch (err) {
    return authErrorResponse(err);
  }
}

const schema = z.object({ pitch: z.string().min(1) });

// Any signed-in attendee can apply once. Re-applying after rejection is
// allowed (resets to PENDING); already-approved/pending users can't reapply.
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const user = requireAuth(session);
    const { pitch } = schema.parse(await req.json());

    const current = await prisma.user.findUnique({ where: { id: user.id } });
    if (!current) throw new ForbiddenError("Not authenticated");
    if (current.organizerStatus === "PENDING") {
      return Response.json({ error: "Your application is already pending review" }, { status: 409 });
    }
    if (current.organizerStatus === "APPROVED") {
      return Response.json({ error: "You're already an approved organizer" }, { status: 409 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { organizerStatus: "PENDING", organizerPitch: pitch, role: "ORGANIZER" },
    });
    return Response.json({ ok: true });
  } catch (err: any) {
    if (err?.issues) return Response.json({ error: "Invalid input" }, { status: 400 });
    return authErrorResponse(err);
  }
}
