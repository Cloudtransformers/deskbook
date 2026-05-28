"use client";

import SlotGrid from "@/components/SlotGrid";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-black text-white">
      <header className="flex items-center justify-between px-6 md:px-12 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-lime rounded-xl flex items-center justify-center">
            <span className="text-black font-bold text-sm">DB</span>
          </div>
          <span className="text-white/80 font-semibold text-lg">DeskBook</span>
        </div>
        <a
          href="/admin"
          className="px-4 py-2 border border-white/20 rounded-full text-white/60 text-sm hover:text-white hover:border-white/40 transition-colors"
        >
          Admin
        </a>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Book a Desk</h1>
          <p className="text-white/50">
            Pick an open slot to reserve your co-working desk for the next 7 days.
          </p>
        </div>
        <SlotGrid />
        <div className="mt-6 flex items-center gap-6 text-sm text-white/40">
          <div className="flex items-center gap-2">
            <span className="inline-block w-4 h-4 rounded bg-lime/20 border border-lime/30" />
            Open
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-4 h-4 rounded bg-white/5 border border-white/10" />
            Booked
          </div>
        </div>
      </main>
    </div>
  );
}
