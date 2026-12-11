export const STATUSES = ["backlog", "todo", "active", "completed"] as const;
export type TaskStatus = typeof STATUSES[number];
export type Task = {
  id: string;
  user_id: string;
  title: string;
  status: TaskStatus;
  position: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};
export type SyncOperation = { id?: number; task_id: string; kind: "upsert" | "delete"; payload: Task; queued_at: string };
export const COLUMNS: { id: TaskStatus; label: string; color: string; soft: string }[] = [
  { id: "backlog", label: "BACKLOG", color: "#f07878", soft: "#f078781a" },
  { id: "todo", label: "TODO", color: "#f0c64e", soft: "#f0c64e1a" },
  { id: "active", label: "ACTIVE", color: "#70a7f5", soft: "#70a7f51a" },
  { id: "completed", label: "COMPLETED", color: "#42c995", soft: "#42c9951a" },
];
