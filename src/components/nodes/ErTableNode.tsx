"use client";

import type { NodeProps } from "@xyflow/react";
import { Database, Lock } from "lucide-react";
import { NodeHandles } from "@/src/components/nodes/NodeHandles";
import { ACCENT_META, type LldNode } from "@/src/types/lld";

export function ErTableNode({ data, selected }: NodeProps<LldNode>) {
  const accent = ACCENT_META[data.accent] ?? ACCENT_META.emerald;
  const columns = data.columns ?? [];

  return (
    <div
      className="group relative min-w-[260px] max-w-[360px] overflow-visible rounded-md border-[1.5px] bg-card text-foreground shadow-sm"
      style={{
        borderColor: selected ? accent.hex : "var(--border)",
        boxShadow: selected
          ? `0 0 0 2px ${accent.border}, 0 10px 26px -8px rgba(0,0,0,0.28)`
          : "0 3px 12px -5px rgba(0,0,0,0.22)",
      }}
    >
      <NodeHandles />

      <div
        className="flex items-center gap-2 rounded-t-[4px] px-3 py-2 text-white"
        style={{ backgroundColor: accent.hex }}
      >
        <Database className="h-3.5 w-3.5 shrink-0 opacity-95" />
        <div className="min-w-0 flex-1">
          <div className="truncate font-mono text-[12.5px] font-bold leading-tight">
            {data.name || "table"}
          </div>
        </div>
        <span className="rounded bg-black/20 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider">
          TABLE
        </span>
        {data.locked ? (
          <Lock className="h-3 w-3 shrink-0 opacity-85" aria-label="Locked" />
        ) : null}
      </div>

      <div className="font-mono text-[11px]">
        {columns.length === 0 ? (
          <div className="px-3 py-2.5 italic text-muted-foreground">no columns</div>
        ) : (
          columns.map((col, idx) => (
            <div
              key={col.id}
              className={`grid grid-cols-[52px_1fr_auto] items-center border-t border-border ${
                idx % 2 === 1 ? "bg-surface/65" : "bg-card"
              } ${idx === columns.length - 1 ? "rounded-b-[4px]" : ""}`}
            >
              <div className="flex h-full items-center gap-0.5 border-r border-border px-1.5 py-1.5">
                {col.isPrimary ? (
                  <span
                    className="rounded px-1 py-px text-[8.5px] font-bold"
                    style={{
                      backgroundColor: "var(--pill-yellow-bg)",
                      color: "var(--pill-yellow-fg)",
                    }}
                  >
                    PK
                  </span>
                ) : null}
                {col.isForeign ? (
                  <span
                    className="rounded px-1 py-px text-[8.5px] font-bold"
                    style={{
                      backgroundColor: "var(--pill-blue-bg)",
                      color: "var(--pill-blue-fg)",
                    }}
                  >
                    FK
                  </span>
                ) : null}
                {col.isUnique && !col.isPrimary && !col.isForeign ? (
                  <span
                    className="rounded px-1 py-px text-[8.5px] font-bold"
                    style={{
                      backgroundColor: "var(--pill-gray-bg)",
                      color: "var(--pill-gray-fg)",
                    }}
                  >
                    UQ
                  </span>
                ) : null}
              </div>
              <span
                className={`truncate px-2.5 py-1.5 ${
                  col.isPrimary ? "font-bold text-foreground" : "font-medium text-foreground"
                }`}
              >
                {col.name}
              </span>
              <span className="shrink-0 pr-2.5 text-[10px] text-muted-foreground">
                {col.type}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
