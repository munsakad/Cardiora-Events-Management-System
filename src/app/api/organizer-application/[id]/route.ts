import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireAdmin, authErrorResponse } from "@/lib/authorize";
import { z } from "zod";

const schema = z.object({ decision: z.enum(["APPROVED", "REJECTED"]) });

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    requireAdmin(session);
    const { decision } = schema.parse(await req.json());

    const user = await prisma.user.update({
      where: { id: params.id },
      data: {
        organizerStatus: decision,
        role: decision === "APPROVED" ? "ORGANIZER" : "ATTENDEE",
      },
    });
    return Response.json({ id: user.id, organizerStatus: user.organizerStatus });
  } catch (err: any) {
    if (err?.issues) return Response.json({ error: "Invalid input" }, { status: 400 });
    return authErrorResponse(err);
  }
}
