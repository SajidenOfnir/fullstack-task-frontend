"use client";
import { addDays, format, isSameDay, isToday, parseISO, startOfWeek } from "date-fns";
import clsx from "clsx";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useDateStore } from "@/store/dateStore";

/**
 * Fully self-contained: reads/writes only the shared date store. Knows
 * nothing about tasks, so it can be reused anywhere a "which day" control
 * is needed without dragging task logic along with it.
 */
export function DateSelector() {
  const { selectedDate, setSelectedDate } = useDateStore();
  const selected = parseISO(selectedDate);
  const weekStart = startOfWeek(selected, { weekStartsOn: 1 });
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const shiftWeek = (dir: number) => setSelectedDate(format(addDays(selected, dir * 7), "yyyy-MM-dd"));

  return (
    <div className="flex items-center gap-1 bg-white border border-line rounded-lg p-1.5">
      <button
        onClick={() => shiftWeek(-1)}
        className="p-1.5 rounded-md text-ink-soft hover:bg-paper transition-colors"
        aria-label="Previous week"
      >
        <ChevronLeft size={16} />
      </button>

      <div className="flex gap-1">
        {days.map((day) => {
          const iso = format(day, "yyyy-MM-dd");
          const isSelected = isSameDay(day, selected);
          return (
            <button
              key={iso}
              onClick={() => setSelectedDate(iso)}
              className={clsx(
                "flex flex-col items-center justify-center w-12 h-12 rounded-md transition-colors relative",
                isSelected ? "bg-blueprint text-white" : "hover:bg-paper text-ink"
              )}
            >
              <span className={clsx("text-[9px] uppercase tracking-wide", isSelected ? "text-white/70" : "text-ink-faint")}>
                {format(day, "EEE")}
              </span>
              <span className="text-sm font-mono font-medium">{format(day, "d")}</span>
              {isToday(day) && !isSelected && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-amber" />
              )}
            </button>
          );
        })}
      </div>

      <button
        onClick={() => shiftWeek(1)}
        className="p-1.5 rounded-md text-ink-soft hover:bg-paper transition-colors"
        aria-label="Next week"
      >
        <ChevronRight size={16} />
      </button>

      <div className="flex items-center gap-1 border-l border-line pl-1 ml-1">
        <button
          onClick={() => setSelectedDate(format(new Date(), "yyyy-MM-dd"))}
          className="text-xs font-medium text-blueprint hover:underline px-2"
        >
          Today
        </button>
        <label className="relative flex items-center p-2 rounded-md hover:bg-paper cursor-pointer text-ink-soft">
          <CalendarDays size={16} />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            className="absolute inset-0 opacity-0 cursor-pointer"
            aria-label="Jump to date"
          />
        </label>
      </div>
    </div>
  );
}
