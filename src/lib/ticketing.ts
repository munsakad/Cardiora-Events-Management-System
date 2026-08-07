import { prisma } from "@/lib/prisma";
import { generateTicketCode } from "@/lib/ticketCode";

/**
 * Marks an order PAID and mints its ticket, atomically incrementing the
 * event's ticketsSold counter against capacity so two concurrent buyers
 * can't both grab the last spot. Idempotent: safe to call twice for the
 * same order (Stripe can retry webhook delivery) — if a ticket already
 * exists, or the order is already PAID, this is a no-op.
 */
export async function mintTicketForOrder(orderId: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { ticket: true } });
    if (!order) throw new Error(`Order ${orderId} not found`);
    if (order.status === "PAID" || order.ticket) return order.ticket;

    const event = await tx.event.findUnique({ where: { id: order.eventId } });
    if (!event) throw new Error(`Event ${order.eventId} not found`);

    // Guard capacity at mint time too (belt and suspenders alongside the
    // check-in-checkout route) using an atomic conditional update.
    const updated = await tx.event.updateMany({
      where: { id: event.id, ticketsSold: { lt: event.capacity } },
      data: { ticketsSold: { increment: 1 } },
    });
    if (updated.count === 0) {
      await tx.order.update({ where: { id: order.id }, data: { status: "FAILED" } });
      throw new Error("Event sold out during checkout");
    }

    await tx.order.update({ where: { id: order.id }, data: { status: "PAID" } });

    const ticket = await tx.ticket.create({
      data: {
        orderId: order.id,
        eventId: order.eventId,
        userId: order.userId,
        code: "pending", // placeholder, replaced right below now that we have the real id
      },
    });
    const code = generateTicketCode(ticket.id);
    return tx.ticket.update({ where: { id: ticket.id }, data: { code } });
  });
}
