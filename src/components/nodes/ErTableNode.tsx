"use client";

import {
  DatabaseIcon,
  KeyLeftIcon,
  LinkChainHorizontalIcon,
  LockCloseIcon,
} from "@pikaicons/core-free";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { AppIcon } from "@/components/icon";
import { ACCENT_META, type LldNode } from "@/src/types/lld";

export function ErTableNode({ data, selected }: NodeProps<LldNode>) {
  const accent = ACCENT_META[data.accent] ?? ACCENT_META.emerald;
  const columns = data.columns ?? [];
  const handleCls =
    "!size-2.5 !rounded-full !border-2 !border-card !bg-brand-purple opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100";

  return (
    <div
      className="group relative min-w-[240px] max-w-[340px] rounded-xl border bg-card text-foreground transition-colors"
      style={{
        borderColor: selected ? "var(--brand-purple)" : "var(--border)",
        boxShadow: selected ? "0 0 0 2px var(--brand-purple-soft)" : "var(--shadow-xs)",
      }}
    >
      <Handle id="top" type="source" position={Position.Top} className={handleCls} />
      <Handle id="right" type="source" position={Position.Right} className={handleCls} />
      <Handle id="bottom" type="source" position={Position.Bottom} className={handleCls} />
      <Handle id="left" type="source" position={Position.Left} className={handleCls} />

      <div
        className="flex items-center gap-2 rounded-t-[11px] border-b border-border px-3 py-2"
        style={{ backgroundColor: accent.softBg }}
      >
        <span style={{ color: accent.hex }}>
          <AppIcon icon={DatabaseIcon} size={13} />
        </span>
        <span className="truncate font-mono text-xs font-semibold">
          {data.name || "table"}
        </span>
        {data.locked ? (
          <AppIcon
            icon={LockCloseIcon}
            size={12}
            label="Locked"
            className="ml-auto text-muted-foreground"
          />
        ) : null}
      </div>

      <div className="divide-y divide-border font-mono text-[11px]">
        {columns.length === 0 ? (
          <div className="px-3 py-2 italic text-muted-foreground">no columns</div>
        ) : (
          columns.map((col) => (
            <div key={col.id} className="flex items-center gap-2 px-3 py-1.5">
              <div className="flex w-7 shrink-0 items-center gap-0.5">
                {col.isPrimary ? (
                  <AppIcon
                    icon={KeyLeftIcon}
                    size={12}
                    label="Primary key"
                    className="text-warning"
                  />
                ) : null}
                {col.isForeign ? (
                  <AppIcon
                    icon={LinkChainHorizontalIcon}
                    size={12}
                    label="Foreign key"
                    className="text-brand-purple"
                  />
                ) : null}
              </div>
              <span className="truncate font-medium text-foreground">
                {col.name}
              </span>
              {col.isUnique && !col.isPrimary ? (
                <span className="rounded bg-surface px-1 text-[11px] text-muted-foreground">
                  UQ
                </span>
              ) : null}
              <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">
                {col.type}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
