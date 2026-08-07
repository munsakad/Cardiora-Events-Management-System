import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireAuth, authErrorResponse } from "@/lib/authorize";
import { stripe } from "@/lib/stripe";
import { z } from "zod";

const schema = z.object({ eventId: z.string() });

// Creates a PENDING Order + a Stripe Checkout Session. The Order only ever
// becomes PAID (and a Ticket only ever gets minted) from the webhook, which
// is the one place we trust that money actually moved — never on this
// request/response, which the client could retry, abandon, or spoof.
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const user = requireAuth(session);
    const { eventId } = schema.parse(await req.json());

    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event || event.status !== "PUBLISHED") {
      return Response.json({ error: "Event not available" }, { status: 404 });
    }
    if (event.ticketsSold >= event.capacity) {
      return Response.json({ error: "This event is sold out" }, { status: 409 });
    }

    const origin = req.headers.get("origin") || process.env.NEXTAUTH_URL || "http://localhost:3000";

    const order = await prisma.order.create({
      data: { userId: user.id, eventId: event.id, amountCents: event.priceCents, status: "PENDING" },
    });

    // Free events: skip Stripe entirely, mint the ticket immediately.
    if (event.priceCents === 0) {
      const { mintTicketForOrder } = await import("@/lib/ticketing");
      await mintTicketForOrder(order.id);
      return Response.json({ free: true, orderId: order.id });
    }

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            unit_amount: event.priceCents,
            product_data: { name: event.title, description: event.venue },
          },
          quantity: 1,
        },
      ],
      metadata: { orderId: order.id, eventId: event.id, userId: user.id },
      success_url: `${origin}/checkout/success?order=${order.id}`,
      cancel_url: `${origin}/checkout/cancel`,
    });

    await prisma.order.update({ where: { id: order.id }, data: { stripeSessionId: checkoutSession.id } });

    return Response.json({ url: checkoutSession.url });
  } catch (err: any) {
    if (err?.issues) return Response.json({ error: "Invalid input" }, { status: 400 });
    return authErrorResponse(err);
  }
}
