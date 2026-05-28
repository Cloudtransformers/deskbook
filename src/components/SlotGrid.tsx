"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SlotGrid() {
  const data = useQuery(api.slots.getWeek);
  const seed = useMutation(api.slots.seed);
  const router = useRouter();

  useEffect(() => {
    if (data && data.slots.length === 0) {
      seed({ dates: data.days });
    }
  }, [data, seed]);

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64 text-white/50">
        Loading availability…
      </div>
    );
  }

  const { days, timeSlots, deskCount, slots } = data;

  function getSlot(date: string, time: string, desk: number) {
    return slots.find(
      (s) => s.date === date && s.time === time && s.desk === desk
    );
  }

  function formatDay(dateStr: string) {
    const d = new Date(dateStr + "T00:00:00");
    return {
      weekday: d.toLocaleDateString("en-US", { weekday: "short" }),
      day: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    };
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="p-2 text-left text-white/40 text-sm font-medium w-20">
              Time
            </th>
            {days.map((date) => {
              const { weekday, day } = formatDay(date);
              return (
                <th
                  key={date}
                  className="p-2 text-center text-white/60 text-sm font-medium"
                >
                  <div>{weekday}</div>
                  <div className="text-white/30 text-xs">{day}</div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {timeSlots.map((time) => (
            <tr key={time}>
              <td className="p-2 text-white/50 text-sm font-mono">{time}</td>
              {days.map((date) => (
                <td key={`${date}-${time}`} className="p-1">
                  <div className="flex gap-1 justify-center">
                    {Array.from({ length: deskCount }, (_, i) => i + 1).map(
                      (desk) => {
                        const slot = getSlot(date, time, desk);
                        const isOpen = slot?.status === "open";
                        return (
                          <button
                            key={desk}
                            disabled={!isOpen}
                            onClick={() => {
                              if (isOpen && slot) {
                                const params = new URLSearchParams({
                                  slotId: slot._id,
                                  desk: String(desk),
                                  date,
                                  time,
                                });
                                router.push(`/book?${params.toString()}`);
                              }
                            }}
                            title={`Desk ${desk} — ${isOpen ? "Open" : slot?.status ?? "loading"}`}
                            className={`w-8 h-8 rounded-md text-xs font-medium transition-all ${
                              isOpen
                                ? "bg-lime/20 text-lime hover:bg-lime/40 hover:scale-110 cursor-pointer"
                                : "bg-white/5 text-white/20 cursor-not-allowed"
                            }`}
                          >
                            D{desk}
                          </button>
                        );
                      }
                    )}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
