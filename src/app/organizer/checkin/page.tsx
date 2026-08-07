"use client";

import { useEffect, useRef, useState } from "react";
import { ScanLine, Camera, CheckCircle2, AlertTriangle, XCircle, Loader2 } from "lucide-react";

type Result = { status: string; message?: string; attendee?: string; event?: string } | null;

export default function CheckinPage() {
  const [manualCode, setManualCode] = useState("");
  const [result, setResult] = useState<Result>(null);
  const [loading, setLoading] = useState(false);
  const [scanCount, setScanCount] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  async function submitCode(code: string) {
    if (!code.trim()) return;
    setLoading(true);
    const res = await fetch("/api/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code.trim() }),
    });
    const body = await res.json();
    setLoading(false);
    setResult(body);
    setScanCount((c) => c + 1);
    setManualCode("");
  }

  // Best-effort camera scanning using the native BarcodeDetector API where
  // available. Falls back to manual code entry everywhere else (Safari,
  // older browsers) — the manual box always works regardless.
  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;
    let raf: number;

    async function start() {
      if (!("BarcodeDetector" in window)) {
        setCameraError("Camera scanning isn't supported in this browser — use manual entry below.");
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (cancelled || !videoRef.current) return;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        // @ts-ignore - BarcodeDetector isn't in TS lib DOM types yet
        const detector = new window.BarcodeDetector({ formats: ["qr_code"] });

        const scan = async () => {
          if (cancelled || !videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes.length > 0) {
              submitCode(codes[0].rawValue);
              return; // pause scanning until user dismisses the result
            }
          } catch {
            /* ignore transient detection errors */
          }
          raf = requestAnimationFrame(scan);
        };
        raf = requestAnimationFrame(scan);
      } catch {
        setCameraError("Camera access denied or unavailable — use manual entry below.");
      }
    }
    start();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  function dismiss() {
    setResult(null);
  }

  return (
    <div className="mx-auto max-w-md px-6 py-12">
      <div className="flex items-center gap-3">
        <span className="btn-icon h-11 w-11 bg-navy/5 text-navy">
          <ScanLine className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-navy">Scan tickets</h1>
          <p className="text-sm text-gray-600">Point the camera at a QR code, or type it in manually.</p>
        </div>
      </div>

      {scanCount > 0 && (
        <p className="mt-3 text-xs font-semibold text-gray-500">{scanCount} ticket{scanCount === 1 ? "" : "s"} scanned this session</p>
      )}

      <div className="card mt-4 !p-0 overflow-hidden">
        <div className="relative bg-black">
          <video ref={videoRef} className="aspect-video w-full bg-black" muted playsInline />
          {!cameraError && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-2/3 w-2/3 rounded-2xl border-2 border-gold/70" />
            </div>
          )}
        </div>
        {cameraError && (
          <p className="flex items-center gap-2 px-4 py-3 text-xs text-gray-500">
            <Camera className="h-4 w-4 flex-shrink-0" /> {cameraError}
          </p>
        )}
      </div>

      <div className="card mt-4 space-y-3">
        <label className="label">Manual entry</label>
        <div className="flex gap-2">
          <input className="input" placeholder="Paste ticket code" value={manualCode} onChange={(e) => setManualCode(e.target.value)} />
          <button onClick={() => submitCode(manualCode)} disabled={loading} className="btn-secondary whitespace-nowrap">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Check in"}
          </button>
        </div>
      </div>

      {result && (
        <div
          className={`card mt-4 animate-scale-in text-center ${
            result.status === "OK" ? "border-ok bg-ok/5" : result.status === "ALREADY_USED" ? "border-gold bg-gold/5" : "border-danger bg-danger/5"
          }`}
        >
          {result.status === "OK" && <CheckCircle2 className="mx-auto h-10 w-10 text-ok" />}
          {result.status === "ALREADY_USED" && <AlertTriangle className="mx-auto h-10 w-10 text-gold-dark" />}
          {result.status !== "OK" && result.status !== "ALREADY_USED" && <XCircle className="mx-auto h-10 w-10 text-danger" />}
          <p className="mt-2 font-bold text-navy">
            {result.status === "OK" ? `Welcome, ${result.attendee}!` : result.status === "ALREADY_USED" ? "Already checked in" : "Invalid ticket"}
          </p>
          {result.message && <p className="mt-1 text-sm text-gray-600">{result.message}</p>}
          <button onClick={dismiss} className="btn-outline btn-sm mt-4">Scan next</button>
        </div>
      )}
    </div>
  );
}
