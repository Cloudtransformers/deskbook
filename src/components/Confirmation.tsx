"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Suspense } from "react";

function ConfirmationInner() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId") as Id<"bookings"> | null;
  const booking = useQuery(
    api.bookings.get,
    bookingId ? { id: bookingId } : "skip"
  );

  if (!bookingId) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-white/50">No booking found.</p>
      </div>
    );
  }

  if (booking === undefined) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        Loading…
      </div>
    );
  }

  if (booking === null) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-white/50">Booking not found.</p>
      </div>
    );
  }

  function formatDate(dateStr: string) {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <main className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 bg-lime/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-lime text-3xl">✓</span>
        </div>

        <h1 className="text-3xl font-bold mb-2">You're booked!</h1>
        <p className="text-white/50 mb-8">
          Your desk reservation is confirmed. See you there.
        </p>

        <div className="p-5 rounded-xl bg-white/5 border border-white/10 text-left space-y-3 mb-8">
          <div className="flex justify-between">
            <span className="text-white/40">Name</span>
            <span className="font-medium">{booking.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/40">Email</span>
            <span className="font-medium">{booking.email}</span>
          </div>
          {booking.slot && (
            <>
              <div className="flex justify-between">
                <span className="text-white/40">Desk</span>
                <span className="font-medium">Desk {booking.slot.desk}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Date</span>
                <span className="font-medium">
                  {formatDate(booking.slot.date)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Time</span>
                <span className="font-medium">{booking.slot.time}</span>
              </div>
            </>
          )}
          {booking.partySize && (
            <div className="flex justify-between">
              <span className="text-white/40">Party size</span>
              <span className="font-medium">{booking.partySize}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-white/40">Status</span>
            <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-500/20 text-yellow-400">
              {booking.status}
            </span>
          </div>
        </div>

        <a
          href="/"
          className="inline-flex px-6 py-3 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors font-medium"
        >
          &larr; Back to grid
        </a>
      </main>
    </div>
  );
}

export default function Confirmation() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black text-white flex items-center justify-center">
          Loading…
        </div>
      }
    >
      <ConfirmationInner />
    </Suspense>
  );
}
