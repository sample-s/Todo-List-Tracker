import Dexie, { type Table } from "dexie";
import type { SyncOperation, Task } from "./types";
class KanbanDB extends Dexie {
  tasks!: Table<Task, string>;
  queue!: Table<SyncOperation, number>;
  constructor() {
    super("personal-kanban-v1");
    this.version(1).stores({ tasks: "id, status, updated_at, deleted_at", queue: "++id, task_id, queued_at" });
  }
}
export const db = new KanbanDB();
