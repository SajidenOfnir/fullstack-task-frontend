"use client";
import { useState } from "react";
import { Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { Priority, Task, TaskStatus } from "@/lib/types";

interface Props {
  task: Task | null;
  defaultDate: string;
  onClose: () => void;
  onSaved: () => void;
  onDeleted: () => void;
}

export function TaskModal({ task, defaultDate, onClose, onSaved, onDeleted }: Props) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? "todo");
  const [priority, setPriority] = useState<Priority>(task?.priority ?? "medium");
  const [dueDate, setDueDate] = useState(task?.due_date ?? defaultDate);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>(task?.tags.map((t) => t.name) ?? []);
  const [saving, setSaving] = useState(false);

  const addTag = () => {
    const value = tagInput.trim();
    if (value && !tags.includes(value)) setTags([...tags, value]);
    setTagInput("");
  };

  const removeTag = (name: string) => setTags(tags.filter((t) => t !== name));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Title is required.");
      return;
    }
    setSaving(true);
    const payload = { title, description, status, priority, due_date: dueDate, tag_names: tags };
    try {
      if (task) {
        await api.patch(`/tasks/${task.id}/`, payload);
        toast.success("Task updated");
      } else {
        await api.post("/tasks/", payload);
        toast.success("Task created");
      }
      onSaved();
    } catch {
      toast.error("Couldn't save that task.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!task) return;
    if (!confirm("Delete this task? This can't be undone.")) return;
    try {
      await api.delete(`/tasks/${task.id}/`);
      toast.success("Task deleted");
      onDeleted();
    } catch {
      toast.error("Couldn't delete that task.");
    }
  };

  return (
    <div
      className="fixed inset-0 bg-ink/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 border border-line"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-lg text-ink">{task ? "Edit task" : "New task"}</h2>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-paper text-ink-soft" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-ink-soft uppercase tracking-wide">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full mt-1.5 border border-line rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blueprint/40 focus:border-blueprint"
              placeholder="e.g. Design landing page"
              autoFocus
            />
          </div>

          <div>
            <label className="text-xs font-medium text-ink-soft uppercase tracking-wide">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full mt-1.5 border border-line rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blueprint/40 focus:border-blueprint resize-none"
              placeholder="Optional details"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink-soft uppercase tracking-wide">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full mt-1.5 border border-line rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blueprint/40 focus:border-blueprint"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-ink-soft uppercase tracking-wide">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full mt-1.5 border border-line rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blueprint/40 focus:border-blueprint"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-ink-soft uppercase tracking-wide">Due date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full mt-1.5 border border-line rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blueprint/40 focus:border-blueprint"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-ink-soft uppercase tracking-wide">Tags</label>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5 mb-1.5">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="text-xs bg-blueprint-light text-blueprint-deep px-2 py-1 rounded-full flex items-center gap-1"
                  >
                    #{t}
                    <button type="button" onClick={() => removeTag(t)} aria-label={`Remove tag ${t}`}>
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag();
                }
              }}
              className="w-full border border-line rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blueprint/40 focus:border-blueprint"
              placeholder="Type a tag, press Enter"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            {task ? (
              <button
                type="button"
                onClick={handleDelete}
                className="text-rust text-sm flex items-center gap-1 hover:underline"
              >
                <Trash2 size={14} /> Delete
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm rounded-md border border-line hover:bg-paper transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm rounded-md bg-blueprint text-white hover:bg-blueprint-deep disabled:opacity-50 transition-colors"
              >
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
