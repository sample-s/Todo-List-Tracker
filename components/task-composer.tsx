
"use client";

import { useState } from "react";
import { Plus, CornerDownLeft, X } from "lucide-react";
import type { TaskStatus } from "@/lib/types";

type TaskComposerProps = {
  status: TaskStatus;
  label: string;
  onAdd: (status: TaskStatus, title: string) => void | Promise<void>;
};

export function TaskComposer({
  status,
  label,
  onAdd,
}: TaskComposerProps) {
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const value = title.trim();

    if (!value || saving) return;

    setSaving(true);

    try {
      await onAdd(status, value);
      setTitle("");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="group mt-4 overflow-hidden rounded-xl border border-white/8 bg-[#202124] transition-all duration-200 hover:border-white/[0.14] focus-within:border-violet-400/50 focus-within:shadow-[0_0_0_3px_rgba(139,92,246,0.08)]">

      {/* Text area */}
      <div className="px-3.5 pt-3">
        <textarea
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void submit();
            }

            if (event.key === "Escape") {
              setTitle("");
            }
          }}
          placeholder={`Add a task to ${label.toLowerCase()}...`}
          rows={2}
          aria-label={`New ${label.toLowerCase()} task`}
          className="min-h-13.5 w-full resize-y bg-transparent text-[13px] leading-6 text-zinc-100 outline-none placeholder:text-zinc-600"
        />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-white/5.5 bg-white/1.5 px-3 py-2">

        <div className="flex items-center gap-1.5 text-[10px] text-zinc-600">
          <CornerDownLeft size={12} />
          <span>Enter to add</span>
          <span className="mx-1 text-zinc-700">·</span>
          <span>Shift + Enter for new line</span>
        </div>

        <div className="flex items-center gap-2">
          {title.length > 0 && (
            <button
              type="button"
              onClick={() => setTitle("")}
              aria-label="Clear task title"
              className="rounded-md p-1.5 text-zinc-500 transition hover:bg-white/[0.07] hover:text-zinc-200"
            >
              <X size={13} />
            </button>
          )}

          <button
            type="button"
            onClick={() => void submit()}
            disabled={!title.trim() || saving}
            className="
              inline-flex items-center gap-1.5 rounded-lg
              bg-violet-500 px-3.5 py-2
              text-[11px] font-semibold text-white
              shadow-[0_2px_10px_rgba(139,92,246,0.15)]
              transition-all duration-200
              hover:-translate-y-0.5 hover:bg-violet-400
              hover:shadow-[0_4px_15px_rgba(139,92,246,0.25)]
              active:translate-y-0
              disabled:cursor-not-allowed disabled:opacity-35
              disabled:hover:translate-y-0
            "
          >
            {saving ? (
              <span>Adding...</span>
            ) : (
              <>
                Add
                <Plus size={14} strokeWidth={2.5} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
