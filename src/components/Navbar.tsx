"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  Ticket,
  Menu,
  X,
  User,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  ChevronDown,
  Sparkles,
} from "lucide-react";

export default function Navbar() {
  const { data: session } = useSession();
  const user = session?.user;
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the account dropdown on outside click, and both menus on route change.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname?.startsWith(href));

  const navLink = (href: string, label: string) => (
    <Link
      href={href}
      className={`relative px-1 py-1 transition-colors hover:text-gold ${isActive(href) ? "text-gold" : "text-white/90"}`}
    >
      {label}
      {isActive(href) && <span className="absolute -bottom-[13px] left-0 right-0 h-0.5 rounded-full bg-gold" />}
    </Link>
  );

  const canApply = user && user.role !== "ORGANIZER" && user.organizerStatus !== "APPROVED" && user.organizerStatus !== "PENDING";
  const isOrganizer = user?.role === "ADMIN" || (user?.role === "ORGANIZER" && user.organizerStatus === "APPROVED");

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy/95 text-white shadow-md backdrop-blur supports-[backdrop-filter]:bg-navy/80">
      <div className="section flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-gold">
          <Ticket className="h-5 w-5" strokeWidth={2.5} />
          Cardiora Events
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
          {navLink("/", "Browse events")}
          {isOrganizer && navLink("/organizer", "Organizer")}
          {user?.role === "ADMIN" && navLink("/admin", "Admin")}
          {canApply && (
            <Link href="/organizer/apply" className="flex items-center gap-1.5 rounded-full border border-gold/40 px-3 py-1.5 text-xs text-gold hover:bg-gold/10">
              <Sparkles className="h-3.5 w-3.5" /> Become an organizer
            </Link>
          )}

          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full bg-white/10 py-1.5 pl-1.5 pr-3 hover:bg-white/15"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold text-xs font-bold text-navy">
                  {user.name?.[0]?.toUpperCase() ?? "U"}
                </span>
                <span className="max-w-[100px] truncate">{user.name}</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${menuOpen ? "rotate-180" : ""}`} />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 animate-scale-in origin-top-right overflow-hidden rounded-lg border border-gray-100 bg-white text-navy shadow-lift">
                  <Link href="/account" className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold hover:bg-paper">
                    <User className="h-4 w-4" /> My tickets
                  </Link>
                  {isOrganizer && (
                    <Link href="/organizer" className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold hover:bg-paper">
                      <LayoutDashboard className="h-4 w-4" /> Organizer dashboard
                    </Link>
                  )}
                  {user.role === "ADMIN" && (
                    <Link href="/admin" className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold hover:bg-paper">
                      <ShieldCheck className="h-4 w-4" /> Admin
                    </Link>
                  )}
                  <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="flex w-full items-center gap-2 border-t border-gray-100 px-4 py-2.5 text-left text-sm font-semibold text-danger hover:bg-danger/5"
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login" className="hover:text-gold">Sign in</Link>
              <Link href="/register" className="btn-primary btn-sm">Sign up</Link>
            </div>
          )}
        </nav>

        {/* Mobile toggle */}
        <button className="btn-icon text-white md:hidden" onClick={() => setMobileOpen((v) => !v)} aria-label="Toggle menu">
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <nav className="animate-fade-in border-t border-white/10 bg-navy-dark px-6 py-4 text-sm font-semibold md:hidden">
          <div className="flex flex-col gap-1">
            <Link href="/" className="rounded-lg px-3 py-2.5 hover:bg-white/10">Browse events</Link>
            {user && <Link href="/account" className="rounded-lg px-3 py-2.5 hover:bg-white/10">My tickets</Link>}
            {isOrganizer && <Link href="/organizer" className="rounded-lg px-3 py-2.5 hover:bg-white/10">Organizer dashboard</Link>}
            {canApply && <Link href="/organizer/apply" className="rounded-lg px-3 py-2.5 text-gold hover:bg-white/10">Become an organizer</Link>}
            {user?.role === "ADMIN" && <Link href="/admin" className="rounded-lg px-3 py-2.5 hover:bg-white/10">Admin</Link>}
          </div>
          <div className="mt-3 border-t border-white/10 pt-3">
            {user ? (
              <button onClick={() => signOut({ callbackUrl: "/" })} className="btn-primary btn-sm w-full">Sign out</button>
            ) : (
              <div className="flex gap-2">
                <Link href="/login" className="btn-outline btn-sm flex-1 !border-white !text-white hover:!bg-white hover:!text-navy">Sign in</Link>
                <Link href="/register" className="btn-primary btn-sm flex-1">Sign up</Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
