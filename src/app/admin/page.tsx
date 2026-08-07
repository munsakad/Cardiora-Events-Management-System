import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ApplicationActions from "./ApplicationActions";
import { ShieldCheck, Inbox } from "lucide-react";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/");

  const applicants = await prisma.user.findMany({
    where: { organizerStatus: "PENDING" },
    select: { id: true, name: true, email: true, organizerPitch: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <div className="flex items-center gap-3">
        <span className="btn-icon h-11 w-11 bg-navy/5 text-navy">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-navy">Organizer applications</h1>
          <p className="text-sm text-gray-600">Approve to let them create and sell tickets for events.</p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {applicants.map((a) => (
          <div key={a.id} className="card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-bold text-navy">{a.name}</p>
                <p className="text-sm text-gray-600">{a.email}</p>
                <p className="mt-1 text-[11px] font-semibold text-gray-400">
                  Applied {new Date(a.createdAt).toLocaleDateString()}
                </p>
              </div>
              <ApplicationActions id={a.id} />
            </div>
            <p className="mt-3 rounded-lg bg-paper px-3.5 py-3 text-sm text-ink">{a.organizerPitch}</p>
          </div>
        ))}
        {applicants.length === 0 && (
          <div className="card flex flex-col items-center gap-2 py-14 text-center">
            <Inbox className="h-8 w-8 text-gray-300" />
            <p className="font-bold text-navy">All caught up</p>
            <p className="text-sm text-gray-500">No pending applications right now.</p>
          </div>
        )}
      </div>
    </div>
  );
}
