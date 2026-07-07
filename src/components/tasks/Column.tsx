"use client";
import { Draggable, Droppable } from "@hello-pangea/dnd";
import { Plus } from "lucide-react";
import { Task, TaskStatus } from "@/lib/types";
import { TaskCard } from "./TaskCard";

interface Props {
  id: TaskStatus;
  title: string;
  tasks: Task[];
  loading: boolean;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
}

export function Column({ id, title, tasks, loading, onAddTask, onEditTask }: Props) {
  return (
    <div className="bg-white/60 border border-line rounded-lg p-3 flex flex-col min-h-[420px]">
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="font-display font-semibold text-sm text-ink flex items-center gap-2">
          {title}
          <span className="text-[11px] font-mono font-normal bg-paper border border-line text-ink-soft rounded px-1.5 py-0.5">
            {tasks.length}
          </span>
        </h3>
        <button
          onClick={onAddTask}
          className="p-1 rounded-md hover:bg-paper text-ink-soft hover:text-blueprint transition-colors"
          aria-label={`Add task to ${title}`}
        >
          <Plus size={16} />
        </button>
      </div>

      <Droppable droppableId={id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 flex flex-col gap-2 rounded-md transition-colors p-1 ${
              snapshot.isDraggingOver ? "bg-blueprint-light/60" : ""
            }`}
          >
            {loading ? (
              <div className="text-xs text-ink-faint text-center py-10 font-mono">Loading…</div>
            ) : tasks.length === 0 ? (
              <div className="text-xs text-ink-faint text-center py-10 border border-dashed border-line rounded-md">
                Nothing here yet
              </div>
            ) : (
              tasks.map((task, index) => (
                <Draggable key={task.id} draggableId={String(task.id)} index={index}>
                  {(dragProvided, dragSnapshot) => (
                    <div
                      ref={dragProvided.innerRef}
                      {...dragProvided.draggableProps}
                      {...dragProvided.dragHandleProps}
                    >
                      <TaskCard task={task} onClick={() => onEditTask(task)} dragging={dragSnapshot.isDragging} />
                    </div>
                  )}
                </Draggable>
              ))
            )}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}
