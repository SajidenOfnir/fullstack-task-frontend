import { Board } from "@/components/tasks/Board";
import { DateSelector } from "@/components/tasks/DateSelector";

export default function TasksPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Tasks</h1>
          <p className="text-sm text-ink-soft">Plan your day, one column at a time.</p>
        </div>
        <DateSelector />
      </div>
      <Board />
    </div>
  );
}
