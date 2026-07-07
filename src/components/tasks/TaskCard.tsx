"use client";
import { format, parseISO } from "date-fns";
import clsx from "clsx";
import { KeyboardEvent, useRef } from "react";
import { Task } from "@/lib/types";

const PRIORITY_STYLES: Record<Task["priority"], { bar: string; text: string; label: string }> = {
  low: { bar: "border-l-pine", text: "text-pine", label: "Low" },
  medium: { bar: "border-l-amber", text: "text-amber-deep", label: "Medium" },
  high: { bar: "border-l-rust", text: "text-rust", label: "High" },
};

export function TaskCard({
  task,
  onClick,
  dragging,
}: {
  task: Task;
  onClick: () => void;
  dragging?: boolean;
}) {
  const priority = PRIORITY_STYLES[task.priority];
  const pointerStart = useRef<{ x: number; y: number } | null>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    pointerStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = (e: React.MouseEvent) => {
    if (pointerStart.current) {
      const dx = e.clientX - pointerStart.current.x;
      const dy = e.clientY - pointerStart.current.y;
      if (Math.hypot(dx, dy) > 5) return;
    }
    onClick();
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={clsx(
        "text-left bg-white rounded-md p-3 border border-line border-l-[3px] shadow-[0_1px_2px_rgba(20,23,31,0.04)] hover:shadow-[0_2px_6px_rgba(20,23,31,0.08)] transition-shadow w-full cursor-grab active:cursor-grabbing",
        priority.bar,
        dragging && "ring-2 ring-blueprint/50 shadow-lg"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-ink leading-snug">{task.title}</p>
        <span className={clsx("text-[10px] font-mono font-medium uppercase shrink-0 mt-0.5", priority.text)}>
          {priority.label}
        </span>
      </div>

      {task.description && (
        <p className="text-xs text-ink-soft mt-1.5 line-clamp-2">{task.description}</p>
      )}

      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {task.tags.map((tag) => (
            <span key={tag.id} className="text-[10px] bg-blueprint-light text-blueprint-deep px-1.5 py-0.5 rounded">
              #{tag.name}
            </span>
          ))}
        </div>
      )}

      <p className="text-[11px] font-mono text-ink-faint mt-2">{format(parseISO(task.due_date), "MMM d, yyyy")}</p>
    </div>
  );
}
