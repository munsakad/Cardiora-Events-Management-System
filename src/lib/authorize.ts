import { Session } from "next-auth";

// Same principle as before: middleware.ts blocks whole route groups as a UX
// convenience; these functions are the real boundary, called right before
// any database read/write in every API route.

export class ForbiddenError extends Error {
  constructor(message = "Forbidden") {
    super(message);
    this.name = "ForbiddenError";
  }
}

export function requireAuth(session: Session | null) {
  if (!session?.user) throw new ForbiddenError("Not authenticated");
  return session.user;
}

export function requireAdmin(session: Session | null) {
  const user = requireAuth(session);
  if (user.role !== "ADMIN") throw new ForbiddenError("Admin only");
  return user;
}

/** Approved organizer or admin — the two roles allowed to manage events. */
export function requireApprovedOrganizer(session: Session | null) {
  const user = requireAuth(session);
  if (user.role === "ADMIN") return user;
  if (user.role !== "ORGANIZER" || user.organizerStatus !== "APPROVED") {
    throw new ForbiddenError("Approved organizer access required");
  }
  return user;
}

/** Only the event's own organizer, or an admin, may manage that event. */
export function requireEventOwnerOrAdmin(session: Session | null, organizerId: string) {
  const user = requireAuth(session);
  if (user.role === "ADMIN") return user;
  if (user.id !== organizerId) throw new ForbiddenError("You don't manage this event");
  return user;
}

export function authErrorResponse(err: unknown) {
  if (err instanceof ForbiddenError) {
    return Response.json({ error: err.message }, { status: err.message === "Not authenticated" ? 401 : 403 });
  }
  console.error(err);
  return Response.json({ error: "Internal server error" }, { status: 500 });
}
