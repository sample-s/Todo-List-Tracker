
"use client";

import { useDroppable } from "@dnd-kit/core";
import { Trash2, Sparkles } from "lucide-react";

export function DeleteBin() {
  const { setNodeRef, isOver, active } = useDroppable({
    id: "delete-bin",
    data: { type: "delete-bin" },
  });

  return (
    <aside
      ref={setNodeRef}
      aria-label="Delete bin. Drop a task here to delete it."
      className={`
        group sticky top-6 flex min-h-70 w-[190px]
        shrink-0 flex-col items-center justify-center
        overflow-hidden rounded-2xl border
        transition-all duration-300 ease-out
        ${
          isOver
            ? "scale-[1.025] border-rose-400/70 bg-gradient-to-b from-rose-500/15 to-rose-950/30 shadow-[0_0_35px_rgba(244,63,94,0.16)]"
            : active
              ? "border-dashed border-rose-400/40 bg-rose-500/[0.04]"
              : "border-white/[0.09] bg-[#202124] hover:border-white/[0.16] hover:bg-[#252629]"
        }
      `}
    >
      {/* Ambient glow */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          isOver ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(244,63,94,0.15), transparent 65%)",
        }}
      />

      {/* Icon */}
      <div
        className={`
          relative mb-5 grid h-[68px] w-[68px] place-items-center
          rounded-[22px] border transition-all duration-300
          ${
            isOver
              ? "rotate-[-8deg] scale-110 border-rose-400/30 bg-rose-500/15 text-rose-400"
              : active
                ? "border-rose-400/20 bg-rose-500/[0.06] text-rose-300"
                : "border-white/[0.07] bg-white/[0.035] text-zinc-500 group-hover:-translate-y-1 group-hover:text-zinc-300"
          }
        `}
      >
        <Trash2
          size={29}
          strokeWidth={1.6}
          className="transition-transform duration-300"
        />

        {isOver && (
          <Sparkles
            size={14}
            className="absolute -right-1 -top-1 text-rose-300"
          />
        )}
      </div>

      <div className="relative text-center">
        <p
          className={`text-[13px] font-semibold tracking-wide transition-colors ${
            isOver ? "text-rose-300" : "text-zinc-300"
          }`}
        >
          {isOver
            ? "Release to delete"
            : active
              ? "Drop it here"
              : "Trash bin"}
        </p>

        <p className="mt-2 text-[11px] text-zinc-500">
          {isOver
            ? "This task will be removed"
            : active
              ? "Move here to remove a task"
              : "Drag tasks here to remove"}
        </p>
      </div>

      {/* Bottom indicator */}
      <div
        className={`absolute inset-x-8 bottom-0 h-[2px] rounded-full transition-all duration-300 ${
          isOver
            ? "bg-rose-400 shadow-[0_0_12px_rgba(251,113,133,0.8)]"
            : "bg-white/[0.06]"
        }`}
      />
    </aside>
  );
}
