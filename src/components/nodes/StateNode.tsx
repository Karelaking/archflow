"use client";

import type { NodeProps } from "@xyflow/react";
import { PikaIcon } from "@pikaicons/react";
import { LockCloseIcon } from "@pikaicons/core-free";
import { NodeHandles } from "@/src/components/nodes/NodeHandles";
import { ACCENT_META, type LldNode } from "@/src/types/lld";

export function StateNode({ data, selected }: NodeProps<LldNode>) {
  const accent = ACCENT_META[data.accent] ?? ACCENT_META.amber;

  return (
    <div
      className="group relative min-w-[175px] max-w-[260px] rounded-full border-[1.5px] bg-card p-1 text-foreground shadow-sm transition-shadow"
      style={{
        borderColor: selected ? "var(--brand-purple)" : accent.border,
        boxShadow: selected
          ? "0 0 0 2px var(--brand-purple-soft)"
          : "var(--shadow-xs)",
      }}
    >
      <NodeHandles />
      <div
        className="flex items-center gap-2.5 rounded-full border px-4 py-2"
        style={{
          borderColor: accent.border,
          backgroundColor: accent.softBg,
        }}
      >
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-card"
          style={{ backgroundColor: accent.hex }}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[12.5px] font-semibold leading-tight">
              {data.name || "State"}
            </span>
            {data.locked ? (
              <PikaIcon icon={LockCloseIcon} className="ml-auto h-3 w-3 shrink-0 text-muted-foreground" aria-label="Locked" />
            ) : null}
          </div>
          {data.description ? (
            <div className="truncate text-[11px] text-muted-foreground">
              {data.description}
            </div>
          ) : (
            <div
              className="font-mono text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: accent.hex }}
            >
              {data.stereotype || "state"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
