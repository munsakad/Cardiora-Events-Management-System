import crypto from "crypto";
import QRCode from "qrcode";

// The QR encodes `<ticketId>.<signature>`, not just the raw ticket ID.
// Signature = HMAC-SHA256(ticketId, TICKET_SIGNING_SECRET), base64url, truncated.
// Anyone can *read* a ticket ID off a screenshot; nobody can *forge* a valid
// signature without the server's secret, so a photocopied/guessed ID alone
// is worthless at check-in. See lib/authorize.ts note + README for the
// two-approaches writeup.

function secret() {
  const s = process.env.TICKET_SIGNING_SECRET;
  if (!s) throw new Error("TICKET_SIGNING_SECRET is not set");
  return s;
}

function sign(ticketId: string): string {
  return crypto.createHmac("sha256", secret()).update(ticketId).digest("base64url").slice(0, 22);
}

export function generateTicketCode(ticketId: string): string {
  return `${ticketId}.${sign(ticketId)}`;
}

export function verifyTicketCode(code: string): { valid: boolean; ticketId?: string } {
  const [ticketId, sig] = code.split(".");
  if (!ticketId || !sig) return { valid: false };
  const expected = sign(ticketId);
  // Constant-time compare to avoid leaking signature bytes via timing.
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return { valid: false };
  return { valid: true, ticketId };
}

export async function ticketCodeToQrDataUrl(code: string): Promise<string> {
  return QRCode.toDataURL(code, { margin: 1, width: 320 });
}
