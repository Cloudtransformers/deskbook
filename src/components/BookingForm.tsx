"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { useState, Suspense } from "react";

function BookingFormInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const slotId = searchParams.get("slotId") as Id<"slots"> | null;
  const desk = searchParams.get("desk");
  const date = searchParams.get("date");
  const time = searchParams.get("time");

  const createBooking = useMutation(api.bookings.create);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [partySize, setPartySize] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!slotId || !desk || !date || !time) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/50 mb-4">No slot selected.</p>
          <a href="/" className="text-lime hover:underline">
            Back to grid
          </a>
        </div>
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }

    setSubmitting(true);
    try {
      const bookingId = await createBooking({
        slotId: slotId!,
        name: name.trim(),
        email: email.trim(),
        partySize: partySize ? parseInt(partySize, 10) : undefined,
      });
      router.push(`/book/confirmation?bookingId=${bookingId}`);
    } catch (err: any) {
      setError(err.message || "Booking failed. The slot may have been taken.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="flex items-center gap-3 px-6 md:px-12 py-6 border-b border-white/10">
        <a href="/" className="text-white/50 hover:text-white transition-colors">
          &larr; Back
        </a>
        <span className="text-white/20">|</span>
        <span className="text-white/80 font-semibold">Book a Desk</span>
      </header>

      <main className="max-w-md mx-auto px-4 py-12">
        <div className="mb-8 p-4 rounded-xl bg-white/5 border border-white/10">
          <div className="text-sm text-white/40 mb-1">Your selection</div>
          <div className="text-lg font-semibold">
            Desk {desk} &middot; {time}
          </div>
          <div className="text-white/50">{formatDate(date)}</div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="name" className="block text-sm text-white/60 mb-1.5">
              Name *
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
              className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:border-lime focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm text-white/60 mb-1.5">
              Email *
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:border-lime focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="partySize" className="block text-sm text-white/60 mb-1.5">
              Party size <span className="text-white/30">(optional, 1–4)</span>
            </label>
            <input
              id="partySize"
              type="number"
              min={1}
              max={4}
              value={partySize}
              onChange={(e) => setPartySize(e.target.value)}
              placeholder="1"
              className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:border-lime focus:outline-none"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-lg bg-lime text-black font-semibold text-lg hover:bg-lime-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Booking…" : "Confirm Booking"}
          </button>
        </form>
      </main>
    </div>
  );
}

export default function BookingForm() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black text-white flex items-center justify-center">
          Loading…
        </div>
      }
    >
      <BookingFormInner />
    </Suspense>
  );
}
