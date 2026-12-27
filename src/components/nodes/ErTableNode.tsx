"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Database, KeyRound, Link2, Lock } from "lucide-react";
import { ACCENT_META, type LldNode } from "@/src/types/lld";

export function ErTableNode({ data, selected }: NodeProps<LldNode>) {
  const accent = ACCENT_META[data.accent] ?? ACCENT_META.emerald;
  const columns = data.columns ?? [];
  const handleCls =
    "!h-2.5 !w-2.5 !rounded-full !border-2 !border-surface !bg-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100";

  return (
    <div
      className="group relative min-w-[240px] max-w-[340px] rounded-lg border bg-card text-foreground shadow-sm"
      style={{
        borderColor: selected ? accent.hex : "var(--border)",
        boxShadow: selected
          ? `0 0 0 2px ${accent.border}, 0 8px 24px -8px rgba(0,0,0,0.35)`
          : "0 2px 10px -4px rgba(0,0,0,0.22)",
      }}
    >
      <Handle id="top" type="source" position={Position.Top} className={handleCls} />
      <Handle id="right" type="source" position={Position.Right} className={handleCls} />
      <Handle id="bottom" type="source" position={Position.Bottom} className={handleCls} />
      <Handle id="left" type="source" position={Position.Left} className={handleCls} />

      <div
        className="flex items-center gap-2 rounded-t-[7px] border-b px-3 py-2"
        style={{
          backgroundColor: accent.softBg,
          borderBottomColor: "var(--border)",
        }}
      >
        <Database className="h-3.5 w-3.5 shrink-0" style={{ color: accent.hex }} />
        <span className="truncate font-mono text-[12.5px] font-semibold">
          {data.name || "table"}
        </span>
        {data.locked ? (
          <Lock className="ml-auto h-3 w-3 shrink-0 text-muted-foreground" aria-label="Locked" />
        ) : null}
      </div>

      <div className="divide-y divide-border-subtle font-mono text-[11px]">
        {columns.length === 0 ? (
          <div className="px-3 py-2 italic text-muted-foreground">no columns</div>
        ) : (
          columns.map((col) => (
            <div key={col.id} className="flex items-center gap-2 px-3 py-1.5">
              <div className="flex w-7 shrink-0 items-center gap-0.5">
                {col.isPrimary ? (
                  <KeyRound className="h-3 w-3 text-amber-500" aria-label="Primary key" />
                ) : null}
                {col.isForeign ? (
                  <Link2 className="h-3 w-3 text-sky-500" aria-label="Foreign key" />
                ) : null}
              </div>
              <span className="truncate font-medium text-foreground">
                {col.name}
              </span>
              {col.isUnique && !col.isPrimary ? (
                <span className="rounded bg-surface-elevated px-1 text-[9px] text-muted-foreground">
                  UQ
                </span>
              ) : null}
              <span className="ml-auto shrink-0 text-[10px] text-foreground-secondary">
                {col.type}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
