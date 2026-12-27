"use client";

import type { NodeProps } from "@xyflow/react";
import { PikaIcon } from "@pikaicons/react";
import { LockCloseIcon } from "@pikaicons/core-free";
import { NodeHandles } from "@/src/components/nodes/NodeHandles";
import { ACCENT_META, type LldNode } from "@/src/types/lld";

export function EnumNode({ data, selected }: NodeProps<LldNode>) {
  const accent = ACCENT_META[data.accent] ?? ACCENT_META.amber;
  const values = data.values ?? [];

  return (
    <div
      className="group relative min-w-[220px] max-w-[320px] rounded-lg border-[1.5px] bg-card text-foreground transition-shadow"
      style={{
        borderTopWidth: 4,
        borderTopColor: selected ? "var(--brand-purple)" : accent.hex,
        borderRightColor: selected ? "var(--brand-purple)" : "var(--border)",
        borderBottomColor: selected ? "var(--brand-purple)" : "var(--border)",
        borderLeftColor: selected ? "var(--brand-purple)" : "var(--border)",
        boxShadow: selected
          ? "0 0 0 2px var(--brand-purple-soft)"
          : "var(--shadow-xs)",
      }}
    >
      <NodeHandles />

      <div
        className="flex items-center gap-2.5 rounded-t-[4px] border-b border-border px-3 py-2"
        style={{ backgroundColor: accent.softBg }}
      >
        <span
          aria-hidden="true"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] font-bold"
          style={{
            backgroundColor: accent.softBg,
            borderColor: accent.border,
            color: accent.hex,
          }}
        >
          E
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[13px] font-semibold leading-tight">
              {data.name || "Untitled"}
            </span>
            {data.locked ? (
              <PikaIcon icon={LockCloseIcon} className="ml-auto h-3 w-3 shrink-0 text-muted-foreground" aria-label="Locked" />
            ) : null}
          </div>
          <span
            className="mt-0.5 inline-block font-mono text-[11px] font-semibold leading-tight tracking-wide"
            style={{ color: accent.hex }}
          >
            «{data.stereotype || "enum"}»
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 px-3 py-2.5 font-mono text-[11px]">
        {values.length === 0 ? (
          <span className="italic text-muted-foreground">No values</span>
        ) : (
          values.map((val, idx) => (
            <span
              key={`${val}-${idx}`}
              className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-medium text-foreground"
              style={{
                backgroundColor: accent.softBg,
                borderColor: accent.border,
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: accent.hex }}
                aria-hidden="true"
              />
              {val}
            </span>
          ))
        )}
      </div>
    </div>
  );
}
