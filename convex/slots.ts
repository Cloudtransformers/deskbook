import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

const TIME_SLOTS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00"];
const DESK_COUNT = 4;

function getNextNDays(n: number): string[] {
  const days: string[] = [];
  const now = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    days.push(d.toISOString().split("T")[0]);
  }
  return days;
}

export const getWeek = query({
  args: {},
  handler: async (ctx) => {
    const days = getNextNDays(7);
    const allSlots = [];
    for (const date of days) {
      const slots = await ctx.db
        .query("slots")
        .withIndex("by_date", (q) => q.eq("date", date))
        .collect();
      allSlots.push(...slots);
    }
    return { days, timeSlots: TIME_SLOTS, deskCount: DESK_COUNT, slots: allSlots };
  },
});

export const seed = mutation({
  args: { dates: v.array(v.string()) },
  handler: async (ctx, { dates }) => {
    for (const date of dates) {
      const existing = await ctx.db
        .query("slots")
        .withIndex("by_date", (q) => q.eq("date", date))
        .first();
      if (existing) continue;

      for (const time of TIME_SLOTS) {
        for (let desk = 1; desk <= DESK_COUNT; desk++) {
          await ctx.db.insert("slots", {
            date,
            time,
            desk,
            status: "open",
          });
        }
      }
    }
  },
});
