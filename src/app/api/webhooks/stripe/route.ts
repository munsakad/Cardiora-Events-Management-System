import { stripe } from "@/lib/stripe";
import { mintTicketForOrder } from "@/lib/ticketing";
import Stripe from "stripe";

// Stripe requires the raw body to verify the webhook signature, so this
// route must NOT run through any body-parsing middleware.
export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !webhookSecret) {
    return Response.json({ error: "Missing signature or webhook secret" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message);
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    if (orderId) {
      try {
        await mintTicketForOrder(orderId);
      } catch (err) {
        console.error("Failed to mint ticket for order", orderId, err);
        // Return 500 so Stripe retries delivery — minting is idempotent.
        return Response.json({ error: "Ticket minting failed" }, { status: 500 });
      }
    }
  }

  return Response.json({ received: true });
}
