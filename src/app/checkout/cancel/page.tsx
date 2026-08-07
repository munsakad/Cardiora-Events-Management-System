import Link from "next/link";
import { XCircle, ArrowLeft } from "lucide-react";

export default function CheckoutCancelPage() {
  return (
    <div className="mx-auto max-w-md px-6 py-16 text-center">
      <div className="card">
        <XCircle className="mx-auto h-12 w-12 text-gray-300" />
        <h1 className="mt-3 text-2xl font-bold text-navy">Checkout cancelled</h1>
        <p className="mt-2 text-gray-600">No charge was made. You can try again anytime.</p>
        <Link href="/" className="btn-outline mt-6 inline-flex">
          <ArrowLeft className="h-4 w-4" /> Back to events
        </Link>
      </div>
    </div>
  );
}
