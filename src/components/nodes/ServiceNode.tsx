"use client";

import type { NodeProps } from "@xyflow/react";
import { PikaIcon } from "@pikaicons/react";
import { LockCloseIcon, ServerIcon } from "@pikaicons/core-free";
import { NodeHandles } from "@/src/components/nodes/NodeHandles";
import { ACCENT_META, type LldNode } from "@/src/types/lld";

export function ServiceNode({ data, selected }: NodeProps<LldNode>) {
  const accent = ACCENT_META[data.accent] ?? ACCENT_META.cyan;

  return (
    <div
      className="group relative ml-2 min-w-[205px] max-w-[290px] rounded-md border-[1.5px] bg-card px-3.5 py-2.5 text-foreground shadow-sm transition-shadow"
      style={{
        borderTopColor: selected ? "var(--brand-purple)" : "var(--border)",
        borderRightColor: selected ? "var(--brand-purple)" : "var(--border)",
        borderLeftColor: selected ? "var(--brand-purple)" : "var(--border)",
        borderBottomWidth: 3.5,
        borderBottomColor: selected ? "var(--brand-purple)" : accent.hex,
        boxShadow: selected
          ? "0 0 0 2px var(--brand-purple-soft)"
          : "var(--shadow-xs)",
      }}
    >
      <NodeHandles />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-[7px] top-3 h-2.5 w-3 rounded-[2px] border-[1.5px] bg-card"
        style={{ borderColor: selected ? accent.hex : accent.border }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-[7px] top-8 h-2.5 w-3 rounded-[2px] border-[1.5px] bg-card"
        style={{ borderColor: selected ? accent.hex : accent.border }}
      />

      <div className="flex items-start gap-2.5 pl-1">
        <div
          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
          style={{ backgroundColor: accent.softBg, color: accent.hex }}
        >
          <PikaIcon icon={ServerIcon} className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span
              className="font-mono text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: accent.hex }}
            >
              «{data.stereotype || "service"}»
            </span>
            {data.locked ? (
              <PikaIcon icon={LockCloseIcon} className="ml-auto h-3 w-3 shrink-0 text-muted-foreground" aria-label="Locked" />
            ) : null}
          </div>
          <div className="truncate text-[13px] font-semibold leading-tight">
            {data.name || "Service"}
          </div>
          {data.description ? (
            <p className="mt-1 line-clamp-3 text-[11px] leading-snug text-muted-foreground">
              {data.description}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
