import Link from "next/link";
import { Ticket, QrCode, ShieldCheck, Sparkles } from "lucide-react";

const points = [
  { icon: QrCode, text: "Unique QR-code ticket for every order" },
  { icon: ShieldCheck, text: "Secure checkout, powered by Stripe" },
  { icon: Sparkles, text: "Publish an event in under two minutes" },
];

export default function AuthBrandPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-navy-gradient p-10 text-white lg:flex lg:w-[45%] lg:flex-col lg:justify-between">
      <div className="bg-hero-grid absolute inset-0 opacity-30 [background-size:22px_22px]" />
      <Link href="/" className="relative flex items-center gap-2 text-lg font-bold text-gold">
        <Ticket className="h-5 w-5" strokeWidth={2.5} />
        Cardiora Events
      </Link>

      <div className="relative">
        <h2 className="text-3xl font-bold leading-tight">Where events happen, and doors open on time.</h2>
        <p className="mt-3 max-w-sm text-blue-100/80">
          Join thousands of attendees and organizers running events on Cardiora — from free meetups
          to ticketed shows.
        </p>
        <div className="mt-8 space-y-4">
          {points.map((p) => (
            <div key={p.text} className="flex items-center gap-3">
              <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-white/10">
                <p.icon className="h-4 w-4 text-gold" />
              </span>
              <p className="text-sm text-blue-100/90">{p.text}</p>
            </div>
          ))}
        </div>
      </div>

      <p className="relative text-xs text-blue-100/50">© {new Date().getFullYear()} Cardiora Events</p>
    </div>
  );
}
