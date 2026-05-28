# Mini-PRD: DeskBook — Co-working Desk Booking App

**Theme:** Co-working Desks (4 desks, 6 slots per day)
**Stack:** Next.js 16 (App Router) + Tailwind CSS + Convex
**Time budget:** 60 minutes
**Date:** 2026-05-28

---

## Convex Schema (shared across all features)

```ts
// convex/schema.ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  slots: defineTable({
    date: v.string(),       // "2026-05-28"
    time: v.string(),       // "09:00"
    desk: v.number(),       // 1–4
    status: v.union(
      v.literal("open"),
      v.literal("booked"),
      v.literal("confirmed"),
      v.literal("cancelled"),
    ),
    bookingId: v.optional(v.id("bookings")),
  }).index("by_date", ["date"]),

  bookings: defineTable({
    slotId: v.id("slots"),
    name: v.string(),
    email: v.string(),
    partySize: v.optional(v.number()),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("cancelled"),
    ),
    createdAt: v.number(),
  }),
});
```

---

## Feature 1 — Availability Grid

**Summary:** A 7-day × 6-slot grid showing open and booked time slots across all 4 co-working desks.

### Convex functions

| Function | Type | Purpose |
|---|---|---|
| `slots.getWeek` | query | Return all slots for a 7-day window starting today |
| `slots.seed` | mutation | Generate open slots for any day that has none yet |

### UI components

| Component | File | Description |
|---|---|---|
| `SlotGrid` | `app/page.tsx` | Main page. Columns = 7 days, rows = 6 time slots (09:00–14:00). Each cell shows 4 desk indicators. Green = open, red = booked. Clicking an open desk navigates to the booking form. |
| `SlotCell` | used inside `SlotGrid` | Single time-slot cell rendering desk availability as small colored badges. |

### Acceptance criteria

- Grid loads via a single Convex reactive query.
- Slots auto-seed when a day has no rows.
- Booked slots are visually distinct and not clickable.

---

## Feature 2 — Booking Form

**Summary:** Customer clicks an open slot, fills in name + email + optional party size, and a Convex mutation books it — then they land on a confirmation screen.

### Convex functions

| Function | Type | Purpose |
|---|---|---|
| `bookings.create` | mutation | Validate slot is still open, create a booking, flip the slot to `"booked"`, link the `bookingId`. Return the new booking ID. |

### UI components

| Component | File | Description |
|---|---|---|
| `BookingForm` | `app/book/page.tsx` | Receives desk, date, time via search params. Fields: name (required), email (required), party size (optional, 1–4). Submit calls the mutation. |
| `Confirmation` | `app/book/confirmation/page.tsx` | Shows "You're booked!" with booking details (date, time, desk number). Link back to the grid. |

### Acceptance criteria

- Double-booking is impossible — mutation checks slot status before writing.
- Required fields validated client-side before calling the mutation.
- On success, redirect to confirmation page.

---

## Feature 3 — Admin Queue

**Summary:** An `/admin` page listing every booking with Confirm and Cancel buttons that mutate booking status in real time.

### Convex functions

| Function | Type | Purpose |
|---|---|---|
| `bookings.list` | query | Return all bookings ordered by `createdAt` desc |
| `bookings.updateStatus` | mutation | Set booking status to `"confirmed"` or `"cancelled"`. Update linked slot accordingly — cancelled frees the slot back to `"open"`. |

### UI components

| Component | File | Description |
|---|---|---|
| `AdminQueue` | `app/admin/page.tsx` | Table with columns: name, email, date, time, desk, status. Each row has Confirm (green) and Cancel (red) buttons. Buttons disabled when action doesn't apply. |
| `StatusBadge` | used inside `AdminQueue` | Colored pill: pending (yellow), confirmed (green), cancelled (red). |

### Acceptance criteria

- Bookings update in real time via Convex reactivity.
- Cancelling a booking frees the slot back to "open."
- No auth required — this is a learning project.

---

## Out of Scope

- Authentication / login
- Payment processing
- Email notifications
- Multi-week navigation
- Mobile-specific layout

---

## Build Order (60-min sprint)

| Block | Minutes | Deliverable |
|---|---|---|
| 1 | 0–10 | Convex schema + seed mutation + `getWeek` query |
| 2 | 10–25 | `SlotGrid` on the home page |
| 3 | 25–40 | `BookingForm` + `bookings.create` mutation + confirmation page |
| 4 | 40–55 | `AdminQueue` + `bookings.list` + `bookings.updateStatus` |
| 5 | 55–60 | Smoke test all three flows end-to-end |
