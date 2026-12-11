"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  LogOut,
  WifiOff,
  Cloud,
  CloudOff,
  Pencil,
  GripVertical,
  Check,
  LoaderCircle,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { db } from "@/lib/db";
import { syncPending } from "@/lib/sync";
import { COLUMNS, type Task, type TaskStatus } from "@/lib/types";
import { TaskComposer } from "@/components/task-composer";
import { DeleteBin } from "@/components/delete-bin";

type Props = { userId: string; email: string; onLogout: () => void };

function TaskCard({
  task,
  onEdit,
  onDelete,
}: {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { task, type: "task" } });

  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      className={`task-card group cursor-grab rounded-xl border border-[#34353b] bg-[#1d1e22] p-3.5 transition-colors hover:border-[#555660] active:cursor-grabbing ${
        isDragging ? "opacity-30" : ""
      }`}
    >
      <div className="flex items-start gap-2.5">
        <span
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-[#666871] opacity-60 transition group-hover:opacity-100"
        >
          <GripVertical size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="break-words text-[14px] leading-5 text-[#e8e8eb]">
            {task.title}
          </p>
          <p
            className="mt-2 text-[11px] text-[#777982]"
            title={new Date(task.created_at).toLocaleString()}
          >
            {new Date(task.created_at).toLocaleString(undefined, {
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}
          </p>
        </div>
        <div className="flex shrink-0 gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              onEdit(task);
            }}
            aria-label="Edit task"
            className="rounded-md p-1.5 text-[#8b8d96] hover:bg-[#34353b] hover:text-white"
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              onDelete(task);
            }}
            aria-label="Delete task"
            className="rounded-md p-1.5 text-[#8b8d96] hover:bg-[#482a2d] hover:text-[#ff8585]"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}

function TaskCardPreview({ task }: { task: Task }) {
  return (
    <article className="rotate-2 rounded-xl border border-[#7065a7] bg-[#24232c] p-3.5 shadow-2xl shadow-black/40">
      <div className="flex items-start gap-2.5">
        <GripVertical size={16} className="mt-0.5 shrink-0 text-[#aaa0dc]" />
        <div className="min-w-0 flex-1">
          <p className="break-words text-[14px] leading-5 text-[#f1efff]">
            {task.title}
          </p>
          <p className="mt-2 text-[11px] text-[#9691a8]">
            {new Date(task.created_at).toLocaleString(undefined, {
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}
          </p>
        </div>
      </div>
    </article>
  );
}

function Column({
  column,
  tasks,
  onAdd,
  onEdit,
  onDelete,
}: {
  column: (typeof COLUMNS)[number];
  tasks: Task[];
  onAdd: (status: TaskStatus, title: string) => void | Promise<void>;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { status: column.id, type: "column" },
  });

  return (
    <section
      className="flex min-h-[430px] min-w-[225px] flex-1 flex-col"
      aria-label={`${column.label} tasks`}
    >
      <div className="mb-4 flex items-center justify-between px-0.5">
        <div className="flex items-center gap-3">
          <h2
            className="text-[15px] font-semibold tracking-wide"
            style={{ color: column.color }}
          >
            {column.label}
          </h2>
          <span className="text-[13px] tabular-nums text-[#92939a]">
            {tasks.length}
          </span>
        </div>
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{
            background: column.color,
            boxShadow: `0 0 12px ${column.color}66`,
          }}
        />
      </div>

      <div
        ref={setNodeRef}
        className={`min-h-[150px] flex-1 space-y-2 rounded-xl border border-dashed p-2 transition ${
          isOver
            ? "border-[#a99af7] bg-[#8b7cf612]"
            : "border-transparent bg-[#17181b]/55"
        }`}
      >
        <SortableContext
          items={tasks.map((task) => task.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </SortableContext>
        {tasks.length === 0 && (
          <div className="flex h-24 items-center justify-center text-[12px] text-[#64666f]">
            Drop tasks here
          </div>
        )}
      </div>

      {/* Add-task composer intentionally stays below the task cards. */}
      <TaskComposer status={column.id} label={column.label} onAdd={onAdd} />
    </section>
  );
}

// Prefer the actual pointer target. This makes the delete bin reliably win
// when a dragged card is released inside it, with rectangle collision as fallback.
const boardCollisionDetection: CollisionDetection = (args) => {
  const pointerHits = pointerWithin(args);
  const deleteBinHit = pointerHits.find(
    (collision) => String(collision.id) === "delete-bin",
  );
  if (deleteBinHit) return [deleteBinHit];
  return pointerHits.length ? pointerHits : rectIntersection(args);
};

export default function Kanban({ userId, email, onLogout }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [ready, setReady] = useState(false);
  const [online, setOnline] = useState(true);
  const [syncState, setSyncState] = useState<
    "synced" | "syncing" | "offline" | "error"
  >("syncing");
  const [pending, setPending] = useState(0);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const visibleTasks = useMemo(
    () =>
      tasks
        .filter((task) => !task.deleted_at)
        .sort(
          (a, b) =>
            a.position - b.position || a.created_at.localeCompare(b.created_at),
        ),
    [tasks],
  );

  const refresh = useCallback(async () => {
    setTasks(await db.tasks.toArray());
  }, []);

  const sync = useCallback(async () => {
    if (!navigator.onLine) {
      setSyncState("offline");
      setPending(await db.queue.count());
      return;
    }
    setSyncState("syncing");
    try {
      const result = await syncPending(userId);
      setPending(result.pending);
      setSyncState(result.ok ? "synced" : "error");
      await refresh();
    } catch {
      setSyncState("error");
      setPending(await db.queue.count());
    }
  }, [userId, refresh]);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      const local = await db.tasks.toArray();
      if (mounted) {
        setTasks(local);
        setReady(true);
      }
      if (navigator.onLine) await sync();
      else {
        setSyncState("offline");
        setPending(await db.queue.count());
      }
    };
    const onlineHandler = () => {
      setOnline(true);
      void sync();
    };
    const offlineHandler = () => {
      setOnline(false);
      setSyncState("offline");
    };
    void init();
    window.addEventListener("online", onlineHandler);
    window.addEventListener("offline", offlineHandler);
    const poll = window.setInterval(() => {
      void refresh();
      setOnline(navigator.onLine);
    }, 2500);
    return () => {
      mounted = false;
      window.removeEventListener("online", onlineHandler);
      window.removeEventListener("offline", offlineHandler);
      window.clearInterval(poll);
    };
  }, [sync, refresh]);

  const persist = async (task: Task, kind: "upsert" | "delete" = "upsert") => {
    await db.transaction("rw", db.tasks, db.queue, async () => {
      await db.tasks.put(task);
      await db.queue.add({
        task_id: task.id,
        kind,
        payload: task,
        queued_at: new Date().toISOString(),
      });
    });
    await refresh();
    setPending(await db.queue.count());
    if (navigator.onLine) void sync();
    else setSyncState("offline");
  };

  const persistBatch = async (items: Task[]) => {
    await db.transaction("rw", db.tasks, db.queue, async () => {
      for (const task of items) {
        await db.tasks.put(task);
        await db.queue.add({
          task_id: task.id,
          kind: "upsert",
          payload: task,
          queued_at: new Date().toISOString(),
        });
      }
    });
    await refresh();
    setPending(await db.queue.count());
    if (navigator.onLine) void sync();
    else setSyncState("offline");
  };

  const addTask = async (status: TaskStatus, title: string) => {
    const now = new Date().toISOString();
    const task: Task = {
      id: crypto.randomUUID(),
      user_id: userId,
      title,
      status,
      position: visibleTasks.filter((item) => item.status === status).length,
      created_at: now,
      updated_at: now,
      deleted_at: null,
    };
    await persist(task);
    toast.success("Task added");
  };

  const editTask = async (task: Task) => {
    const value = window.prompt("Edit task title", task.title);
    if (value === null) return;
    if (!value.trim()) {
      toast.error("Task title cannot be empty");
      return;
    }
    await persist({
      ...task,
      title: value.trim(),
      updated_at: new Date().toISOString(),
    });
    toast.success("Task updated");
  };

  const deleteTask = async (task: Task, askConfirmation = true) => {
    if (askConfirmation && !window.confirm(`Delete “${task.title}”?`)) return;
    const now = new Date().toISOString();
    await persist(
      { ...task, deleted_at: now, updated_at: now },
      "delete",
    );
    toast.success("Task deleted");
  };

  const moveTask = async (
    task: Task,
    status: TaskStatus,
    position?: number,
  ) => {
    const inColumn = visibleTasks.filter(
      (item) => item.status === status && item.id !== task.id,
    );
    const nextPosition = position ?? inColumn.length;
    const updated = {
      ...task,
      status,
      position: nextPosition,
      updated_at: new Date().toISOString(),
    };
    const reordered = [...inColumn];
    reordered.splice(
      Math.max(0, Math.min(nextPosition, reordered.length)),
      0,
      updated,
    );
    await persistBatch(
      reordered.map((item, index) => ({
        ...item,
        position: index,
        updated_at: item.id === task.id ? updated.updated_at : item.updated_at,
      })),
    );
  };

  const onDragStart = (event: DragStartEvent) => {
    setActiveTask(
      visibleTasks.find((task) => task.id === String(event.active.id)) ?? null,
    );
  };

  const onDragEnd = async (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const task = visibleTasks.find((item) => item.id === String(active.id));
    if (!task) return;

    if (String(over.id) === "delete-bin") {
      // Dragging to the bin is the confirmation: delete immediately.
      await deleteTask(task, false);
      return;
    }

    const targetTask = visibleTasks.find((item) => item.id === String(over.id));
    const targetStatus =
      targetTask?.status ??
      (["backlog", "todo", "active", "completed"].includes(String(over.id))
        ? (String(over.id) as TaskStatus)
        : null);
    if (!targetStatus) return;

    if (targetTask && targetTask.status === task.status) {
      const columnTasks = visibleTasks.filter(
        (item) => item.status === task.status,
      );
      const oldIndex = columnTasks.findIndex((item) => item.id === task.id);
      const newIndex = columnTasks.findIndex(
        (item) => item.id === targetTask.id,
      );
      if (oldIndex !== newIndex) {
        const moved = arrayMove(columnTasks, oldIndex, newIndex);
        await persistBatch(
          moved.map((item, index) => ({
            ...item,
            position: index,
            updated_at:
              item.id === task.id ? new Date().toISOString() : item.updated_at,
          })),
        );
      }
    } else if (targetStatus !== task.status) {
      await moveTask(task, targetStatus);
    }
  };

  const statusText =
    syncState === "syncing"
      ? "Syncing"
      : syncState === "offline"
        ? "Working locally"
        : syncState === "error"
          ? "Sync issue"
          : pending
            ? `${pending} pending`
            : "Synced";
  const StatusIcon =
    syncState === "syncing"
      ? LoaderCircle
      : syncState === "offline"
        ? WifiOff
        : syncState === "error"
          ? CloudOff
          : Cloud;

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center text-sm text-[#a1a1aa]">
        <LoaderCircle className="mr-2 animate-spin" size={18} /> Loading your
        board…
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#111214] text-[#f4f4f5]">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#292a2f] bg-[#151619] px-6 py-4 md:px-9">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#a99af7] to-[#6f60c9] text-lg font-bold text-white shadow-lg shadow-violet-900/20">
            K
          </div>
          <div>
            <h1 className="text-[16px] font-semibold tracking-tight">
              Personal Kanban
            </h1>
            <p className="text-[11px] text-[#777982]">
              A little progress, every day.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div
            title={statusText}
            className="flex items-center gap-2 rounded-full border border-[#303138] bg-[#1d1e22] px-3 py-1.5 text-[11px] text-[#a1a2aa]"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${online ? "bg-[#45c995]" : "bg-[#f0bd4d]"}`}
            />
            <StatusIcon
              size={13}
              className={syncState === "syncing" ? "animate-spin" : ""}
            />
            <span>{online ? statusText : "Offline"}</span>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title={`Sign out ${email}`}
            className="rounded-lg border border-[#303138] p-2 text-[#a1a2aa] hover:bg-[#292a30] hover:text-white"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-[1800px] px-5 py-8 md:px-9 md:py-10">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-[11px] font-medium uppercase tracking-[.18em] text-[#73757e]">
              Your workspace
            </p>
            <h2 className="text-[25px] font-semibold tracking-tight">
              Board overview
            </h2>
          </div>
          <p className="text-xs text-[#747680]">
            {visibleTasks.length} {visibleTasks.length === 1 ? "task" : "tasks"} ·
            Changes save automatically
          </p>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={boardCollisionDetection}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          onDragCancel={() => setActiveTask(null)}
        >
          <div className="board-scroll flex items-start gap-4 overflow-x-auto pb-5 xl:gap-5">
            {COLUMNS.map((column) => (
              <div key={column.id} className="flex min-w-[225px] flex-1">
                <Column
                  column={column}
                  tasks={visibleTasks.filter(
                    (task) => task.status === column.id,
                  )}
                  onAdd={addTask}
                  onEdit={editTask}
                  onDelete={deleteTask}
                />
              </div>
            ))}
            <DeleteBin />
          </div>
          <DragOverlay dropAnimation={null}>
            {activeTask ? (
              <div className="w-[260px]">
                <TaskCardPreview task={activeTask} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>

        <div className="mt-4 flex items-center gap-2 text-[11px] text-[#656770]">
          <Check size={13} /> Tasks are saved on this device first, then synced
          to your private cloud database.
        </div>
      </div>
    </main>
  );
}
