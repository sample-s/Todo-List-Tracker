
import { db } from "./db";
import { getSupabase } from "./supabase";
import type { Task } from "./types";

let syncing = false;

function logSupabaseError(
  context: string,
  error: {
    message?: string;
    details?: string;
    hint?: string;
    code?: string;
  }
) {
  console.error(`[Kanban] ${context}:`, {
    message: error.message,
    code: error.code,
    details: error.details,
    hint: error.hint,
  });
}

export async function syncPending(
  userId: string
): Promise<{ ok: boolean; pending: number }> {
  const pendingCount = () => db.queue.count();

  if (typeof window === "undefined" || !navigator.onLine) {
    return { ok: false, pending: await pendingCount() };
  }

  const supabase = getSupabase();

  if (!supabase || syncing) {
    return { ok: false, pending: await pendingCount() };
  }

  syncing = true;

  try {
    // 1. Verify actual Supabase authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new Error(
        `Supabase authentication failed: ${
          authError?.message ?? "No authenticated user"
        }`
      );
    }

    console.log("[Kanban] Authentication diagnostic:", {
      authenticatedUserId: user.id,
      email: user.email,
      suppliedUserId: userId,
    });

    // Never sync data under another user's identity
    if (user.id !== userId) {
      throw new Error(
        "User ID mismatch. Sync stopped to protect your tasks."
      );
    }

    // 2. Process pending local changes
    const items = await db.queue.orderBy("id").toArray();

    for (const item of items) {
      const payload = {
        ...item.payload,
        user_id: user.id,
      };

      if (!payload.id) {
        throw new Error("Task is missing its ID.");
      }

      if (!payload.title || !payload.status) {
        throw new Error(
          `Task ${payload.id} is missing title or status.`
        );
      }

      console.log("[Kanban] Uploading task:", {
        id: payload.id,
        user_id: payload.user_id,
        authenticated_user_id: user.id,
      });

      const { error } = await supabase
        .from("tasks")
        .upsert(payload, { onConflict: "id" });

      if (error) {
        logSupabaseError("Task upload failed", error);
        throw error;
      }

      // Delete queue item only after successful upload
      if (item.id !== undefined) {
        await db.queue.delete(item.id);
      }
    }

    // 3. Fetch latest cloud tasks
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.id);

    if (error) {
      logSupabaseError("Cloud fetch failed", error);
      throw error;
    }

    // 4. Merge cloud data with local data
    const localTasks = await db.tasks.toArray();
    const queuedItems = await db.queue.toArray();

    const queuedIds = new Set(
      queuedItems.map((item) => item.task_id)
    );

    const localMap = new Map(
      localTasks.map((task) => [task.id, task])
    );

    for (const remote of (data ?? []) as Task[]) {
      if (queuedIds.has(remote.id)) continue;

      const existing = localMap.get(remote.id);

      const remoteTime = new Date(remote.updated_at).getTime();
      const localTime = existing
        ? new Date(existing.updated_at).getTime()
        : 0;

      if (!existing || remoteTime > localTime) {
        await db.tasks.put(remote);
      }
    }

    console.log("[Kanban] Sync completed successfully.");

    return {
      ok: true,
      pending: await pendingCount(),
    };

  } catch (error: unknown) {
    const details =
      error instanceof Error
        ? {
            message: error.message,
            stack: error.stack,
          }
        : error;

    console.error("[Kanban] Sync diagnostic:", details);

    return {
      ok: false,
      pending: await db.queue.count(),
    };

  } finally {
    syncing = false;
  }
}
