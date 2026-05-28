"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-yellow-500/20 text-yellow-400",
    confirmed: "bg-green-500/20 text-green-400",
    cancelled: "bg-red-500/20 text-red-400",
  };
  return (
    <span
      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status] ?? "bg-white/10 text-white/50"}`}
    >
      {status}
    </span>
  );
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default function AdminQueue() {
  const bookings = useQuery(api.bookings.list);
  const updateStatus = useMutation(api.bookings.updateStatus);

  function handleAction(id: Id<"bookings">, status: "confirmed" | "cancelled") {
    updateStatus({ id, status });
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="flex items-center justify-between px-6 md:px-12 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <a href="/" className="text-white/50 hover:text-white transition-colors">
            &larr; Back
          </a>
          <span className="text-white/20">|</span>
          <span className="text-white/80 font-semibold text-lg">Admin Queue</span>
        </div>
        {bookings && (
          <span className="text-white/40 text-sm">
            {bookings.length} booking{bookings.length !== 1 && "s"}
          </span>
        )}
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {bookings === undefined && (
          <div className="text-center text-white/50 py-20">Loading…</div>
        )}

        {bookings && bookings.length === 0 && (
          <div className="text-center text-white/40 py-20">
            No bookings yet. They'll appear here in real time.
          </div>
        )}

        {bookings && bookings.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10 text-left text-sm text-white/40">
                  <th className="pb-3 pr-4 font-medium">Name</th>
                  <th className="pb-3 pr-4 font-medium">Email</th>
                  <th className="pb-3 pr-4 font-medium">Desk</th>
                  <th className="pb-3 pr-4 font-medium">Date</th>
                  <th className="pb-3 pr-4 font-medium">Time</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr
                    key={b._id}
                    className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-4 pr-4 font-medium">{b.name}</td>
                    <td className="py-4 pr-4 text-white/60">{b.email}</td>
                    <td className="py-4 pr-4">
                      {b.slot ? `Desk ${b.slot.desk}` : "—"}
                    </td>
                    <td className="py-4 pr-4 text-white/60">
                      {b.slot ? formatDate(b.slot.date) : "—"}
                    </td>
                    <td className="py-4 pr-4 font-mono text-sm">
                      {b.slot?.time ?? "—"}
                    </td>
                    <td className="py-4 pr-4">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="py-4 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => handleAction(b._id, "confirmed")}
                          disabled={b.status === "confirmed" || b.status === "cancelled"}
                          className="px-3 py-1.5 rounded-md text-xs font-medium bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => handleAction(b._id, "cancelled")}
                          disabled={b.status === "cancelled"}
                          className="px-3 py-1.5 rounded-md text-xs font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          Cancel
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
