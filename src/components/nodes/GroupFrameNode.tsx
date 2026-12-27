"use client";

import { NodeResizer, type NodeProps } from "@xyflow/react";
import { ACCENT_META, type LldNode } from "@/src/types/lld";

export function GroupFrameNode({ data, selected }: NodeProps<LldNode>) {
  const accent = ACCENT_META[data.accent] ?? ACCENT_META.slate;

  return (
    <div className="relative h-full w-full pt-5">
      <NodeResizer
        isVisible={selected}
        minWidth={220}
        minHeight={140}
        lineStyle={{ borderColor: accent.hex }}
        handleStyle={{ backgroundColor: accent.hex, borderColor: "var(--surface)" }}
      />

      <div
        className="absolute left-0 top-0 inline-flex items-center gap-1.5 rounded-t-md border-x-2 border-t-2 px-2.5 py-0.5 text-[11px] font-semibold text-foreground"
        style={{
          borderColor: selected ? accent.hex : accent.border,
          backgroundColor: accent.softBg,
        }}
      >
        {data.stereotype ? (
          <span className="font-mono text-[9.5px] uppercase" style={{ color: accent.hex }}>
            {data.stereotype}
          </span>
        ) : null}
        <span>{data.name || "Boundary"}</span>
      </div>

      <div
        className="h-full w-full rounded-b-xl rounded-tr-xl border-2 border-dashed"
        style={{
          borderColor: selected ? accent.hex : accent.border,
          backgroundColor: `color-mix(in oklab, ${accent.softBg} 55%, transparent)`,
        }}
      />
    </div>
  );
}
