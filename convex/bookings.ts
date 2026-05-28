import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    slotId: v.id("slots"),
    name: v.string(),
    email: v.string(),
    partySize: v.optional(v.number()),
  },
  handler: async (ctx, { slotId, name, email, partySize }) => {
    const slot = await ctx.db.get(slotId);
    if (!slot || slot.status !== "open") {
      throw new Error("This slot is no longer available.");
    }

    const bookingId = await ctx.db.insert("bookings", {
      slotId,
      name,
      email,
      partySize,
      status: "pending",
      createdAt: Date.now(),
    });

    await ctx.db.patch(slotId, {
      status: "booked",
      bookingId,
    });

    return bookingId;
  },
});

export const get = query({
  args: { id: v.id("bookings") },
  handler: async (ctx, { id }) => {
    const booking = await ctx.db.get(id);
    if (!booking) return null;

    const slot = await ctx.db.get(booking.slotId);
    return { ...booking, slot };
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    const bookings = await ctx.db.query("bookings").order("desc").take(100);
    const results = [];
    for (const booking of bookings) {
      const slot = await ctx.db.get(booking.slotId);
      results.push({ ...booking, slot });
    }
    return results;
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("bookings"),
    status: v.union(v.literal("confirmed"), v.literal("cancelled")),
  },
  handler: async (ctx, { id, status }) => {
    const booking = await ctx.db.get(id);
    if (!booking) throw new Error("Booking not found.");

    await ctx.db.patch(id, { status });

    if (status === "cancelled") {
      await ctx.db.patch(booking.slotId, {
        status: "open",
        bookingId: undefined,
      });
    } else if (status === "confirmed") {
      await ctx.db.patch(booking.slotId, { status: "confirmed" });
    }
  },
});
