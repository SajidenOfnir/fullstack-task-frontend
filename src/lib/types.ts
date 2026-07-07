export type TaskStatus = "todo" | "in_progress" | "done";
export type Priority = "low" | "medium" | "high";

export interface Tag {
  id: number;
  name: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  due_date: string; // YYYY-MM-DD
  tags: Tag[];
  order: number;
  created_at: string;
  updated_at: string;
}

export interface Annotation {
  id: number;
  image: number;
  points: [number, number][]; // normalized 0-1 fractions of width/height
  label: string;
  color: string;
  created_at: string;
}

export interface AnnotatedImage {
  id: number;
  image: string; // absolute URL
  original_name: string;
  width: number;
  height: number;
  uploaded_at: string;
  annotations: Annotation[];
}

export interface User {
  id: number;
  email: string;
  name: string;
}
