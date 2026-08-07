import Link from "next/link";
import { Ticket, Mail, MapPin, Globe, MessageCircle, Send } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-white/10 bg-navy-darker text-white">
      <div className="section grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2 text-lg font-bold text-gold">
            <Ticket className="h-5 w-5" strokeWidth={2.5} />
            Cardiora Events
          </Link>
          <p className="mt-3 max-w-xs text-sm text-blue-100/70">
            The simplest way to publish an event, sell tickets, and scan people in at the door — no
            middlemen, no headaches.
          </p>
          <div className="mt-5 flex items-center gap-3">
            <a href="#" aria-label="Website" className="btn-icon bg-white/5 text-blue-100 hover:bg-white/10 hover:text-gold">
              <Globe className="h-4 w-4" />
            </a>
            <a href="#" aria-label="Community" className="btn-icon bg-white/5 text-blue-100 hover:bg-white/10 hover:text-gold">
              <MessageCircle className="h-4 w-4" />
            </a>
            <a href="#" aria-label="Newsletter" className="btn-icon bg-white/5 text-blue-100 hover:bg-white/10 hover:text-gold">
              <Send className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-blue-100/50">Explore</p>
          <nav className="mt-4 flex flex-col gap-2.5 text-sm text-blue-100/80">
            <Link href="/" className="w-fit hover:text-gold">Browse events</Link>
            <Link href="/organizer/apply" className="w-fit hover:text-gold">Become an organizer</Link>
            <Link href="/account" className="w-fit hover:text-gold">My tickets</Link>
          </nav>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-blue-100/50">Organizers</p>
          <nav className="mt-4 flex flex-col gap-2.5 text-sm text-blue-100/80">
            <Link href="/organizer" className="w-fit hover:text-gold">Dashboard</Link>
            <Link href="/organizer/events/new" className="w-fit hover:text-gold">Create an event</Link>
            <Link href="/organizer/checkin" className="w-fit hover:text-gold">Scan check-in</Link>
          </nav>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-blue-100/50">Get in touch</p>
          <div className="mt-4 flex flex-col gap-2.5 text-sm text-blue-100/80">
            <a href="mailto:hello@cardiora.events" className="flex items-center gap-2 hover:text-gold">
              <Mail className="h-4 w-4 flex-shrink-0" /> hello@cardiora.events
            </a>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 flex-shrink-0" /> Remote-first · USA
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5">
        <div className="section flex flex-col items-center justify-between gap-2 text-xs text-blue-100/50 sm:flex-row">
          <p>© {year} Cardiora Events. All rights reserved.</p>
          <div className="flex gap-5">
            <a href="#" className="hover:text-gold">Privacy</a>
            <a href="#" className="hover:text-gold">Terms</a>
            <a href="#" className="hover:text-gold">Support</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
