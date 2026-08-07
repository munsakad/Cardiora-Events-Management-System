"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Hourglass, CheckCircle2, Rocket, Loader2, Sparkles } from "lucide-react";

export default function OrganizerApplyPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [pitch, setPitch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const status = session?.user.organizerStatus;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/organizer-application", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pitch }),
    });
    setLoading(false);
    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? "Could not submit application");
      return;
    }
    setDone(true);
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 text-center">
        <div className="card">
          <p className="text-gray-600">Sign in first, then come back to apply.</p>
          <button onClick={() => router.push("/login")} className="btn-secondary mt-4">Sign in</button>
        </div>
      </div>
    );
  }

  if (status === "APPROVED") {
    return (
      <div className="mx-auto max-w-md px-6 py-16 text-center">
        <div className="card">
          <CheckCircle2 className="mx-auto h-10 w-10 text-ok" />
          <p className="mt-3 text-gray-600">You're already an approved organizer.</p>
          <button onClick={() => router.push("/organizer")} className="btn-primary mt-4">Go to dashboard</button>
        </div>
      </div>
    );
  }

  if (status === "PENDING" || done) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 text-center">
        <div className="card">
          <Hourglass className="mx-auto h-10 w-10 text-gold-dark" />
          <h1 className="mt-3 text-xl font-bold text-navy">Application received</h1>
          <p className="mt-2 text-gray-600">An admin will review it and approve you to start creating events.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <span className="mx-auto flex w-fit items-center gap-1.5 rounded-full bg-navy/5 px-3 py-1 text-xs font-bold text-navy">
        <Sparkles className="h-3.5 w-3.5" /> Organizer application
      </span>
      <h1 className="mt-3 text-center text-2xl font-bold text-navy">Become an organizer</h1>
      <p className="mt-2 text-center text-sm text-gray-600">Tell us what you're planning to run.</p>
      <form onSubmit={onSubmit} className="card mt-6 space-y-4">
        <div>
          <label className="label">What kind of events will you host?</label>
          <textarea required rows={4} className="input" value={pitch} onChange={(e) => setPitch(e.target.value)} placeholder="e.g. Monthly hardware meetups for local students…" />
        </div>
        {error && <p className="text-sm font-semibold text-danger">{error}</p>}
        <button type="submit" disabled={loading} className="btn-secondary w-full">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}
          {loading ? "Submitting…" : "Submit application"}
        </button>
      </form>
    </div>
  );
}
