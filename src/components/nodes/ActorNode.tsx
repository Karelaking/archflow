"use client";

import type { NodeProps } from "@xyflow/react";
import { PikaIcon } from "@pikaicons/react";
import { LockCloseIcon } from "@pikaicons/core-free";
import { NodeHandles } from "@/src/components/nodes/NodeHandles";
import { ACCENT_META, type LldNode } from "@/src/types/lld";

export function ActorNode({ data, selected }: NodeProps<LldNode>) {
  const accent = ACCENT_META[data.accent] ?? ACCENT_META.rose;

  return (
    <div className="group relative flex min-w-[150px] max-w-[220px] flex-col items-center">
      <NodeHandles />
      <div
        className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 bg-card shadow-sm transition-shadow"
        style={{
          borderColor: selected ? accent.hex : accent.border,
          boxShadow: selected ? `0 0 0 3px ${accent.softBg}` : undefined,
        }}
      >
        <svg
          viewBox="0 0 32 32"
          className="h-7 w-7"
          fill="none"
          stroke={accent.hex}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="16" cy="8" r="4" />
          <line x1="16" y1="12" x2="16" y2="22" />
          <line x1="9" y1="16" x2="23" y2="16" />
          <line x1="16" y1="22" x2="10.5" y2="29" />
          <line x1="16" y1="22" x2="21.5" y2="29" />
        </svg>
      </div>

      <div
        className="-mt-2 flex w-full flex-col items-center rounded-lg border-[1.5px] bg-card px-3 pb-2 pt-3 text-center shadow-sm"
        style={{
          borderColor: selected ? accent.hex : "var(--border)",
          boxShadow: selected ? `0 0 0 2px ${accent.border}` : undefined,
        }}
      >
        <span
          className="font-mono text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: accent.hex }}
        >
          «{data.stereotype || "actor"}»
        </span>
        <div className="mt-0.5 flex items-center gap-1">
          <span className="truncate text-[12.5px] font-semibold text-foreground">
            {data.name || "Actor"}
          </span>
          {data.locked ? (
            <PikaIcon icon={LockCloseIcon} className="h-3 w-3 shrink-0 text-muted-foreground" aria-label="Locked" />
          ) : null}
        </div>
        {data.description ? (
          <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
            {data.description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
