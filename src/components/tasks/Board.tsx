"use client";
import { useCallback, useEffect, useState } from "react";
import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useDateStore } from "@/store/dateStore";
import { Task, TaskStatus } from "@/lib/types";
import { Column } from "./Column";
import { TaskModal } from "./TaskModal";

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: "todo", title: "To Do" },
  { id: "in_progress", title: "In Progress" },
  { id: "done", title: "Done" },
];

export function Board() {
  const { selectedDate } = useDateStore();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalTask, setModalTask] = useState<Task | "new" | null>(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get<Task[]>("/tasks/", { params: { date: selectedDate } });
      setTasks(data);
    } catch {
      toast.error("Couldn't load tasks for this day.");
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const onDragEnd = async (result: DropResult) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const destStatus = destination.droppableId as TaskStatus;
    const moved = tasks.find((t) => String(t.id) === draggableId);
    if (!moved) return;

    // Recompute local ordering optimistically so the drag feels instant,
    // then persist the same shape to the backend.
    const withoutMoved = tasks.filter((t) => t.id !== moved.id);
    const destTasks = withoutMoved.filter((t) => t.status === destStatus);
    destTasks.splice(destination.index, 0, { ...moved, status: destStatus });
    const reindexedDest = destTasks.map((t, i) => ({ ...t, order: i }));
    const others = withoutMoved.filter((t) => t.status !== destStatus);
    const next = [...others, ...reindexedDest];
    setTasks(next);

    try {
      await api.post("/tasks/reorder/", {
        tasks: reindexedDest.map((t) => ({ id: t.id, status: t.status, order: t.order })),
      });
    } catch {
      toast.error("Couldn't save the new order — reverting.");
      fetchTasks();
    }
  };

  return (
    <>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COLUMNS.map((col) => (
            <Column
              key={col.id}
              id={col.id}
              title={col.title}
              tasks={tasks.filter((t) => t.status === col.id).sort((a, b) => a.order - b.order)}
              loading={loading}
              onAddTask={() => setModalTask("new")}
              onEditTask={(task) => setModalTask(task)}
            />
          ))}
        </div>
      </DragDropContext>

      {modalTask && (
        <TaskModal
          task={modalTask === "new" ? null : modalTask}
          defaultDate={selectedDate}
          onClose={() => setModalTask(null)}
          onSaved={() => {
            setModalTask(null);
            fetchTasks();
          }}
          onDeleted={() => {
            setModalTask(null);
            fetchTasks();
          }}
        />
      )}
    </>
  );
}
