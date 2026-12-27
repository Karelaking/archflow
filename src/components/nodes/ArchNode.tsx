"use client";

import {
  LockCloseIcon,
  PencilEditIcon,
  PinIcon,
  ServerIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { Handle, NodeResizer, Position, type NodeProps } from "@xyflow/react";
import { AppIcon } from "@/components/icon";
import { ACCENT_META, type LldNode } from "@/src/types/lld";

export function ArchNode({ data, selected }: NodeProps<LldNode>) {
  const accent = ACCENT_META[data.accent] ?? ACCENT_META.cyan;
  const handleCls =
    "!size-2.5 !rounded-full !border-2 !border-card !bg-brand-purple opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100";

  if (data.kind === "note") {
    return (
      <div
        className="group relative min-w-[200px] max-w-[280px] rounded-xl border px-3.5 py-2.5 text-foreground"
        style={{
          backgroundColor: accent.softBg,
          borderColor: selected ? accent.hex : accent.border,
        }}
      >
        <Handle id="top" type="source" position={Position.Top} className={handleCls} />
        <Handle id="right" type="source" position={Position.Right} className={handleCls} />
        <Handle id="bottom" type="source" position={Position.Bottom} className={handleCls} />
        <Handle id="left" type="source" position={Position.Left} className={handleCls} />
        <div className="mb-1 flex items-center gap-1.5">
          <AppIcon icon={PencilEditIcon} size={13} className="text-muted-foreground" />
          <span className="truncate text-xs font-semibold">{data.name || "Note"}</span>
        </div>
        <p className="whitespace-pre-wrap text-[11px] leading-relaxed text-muted-foreground">
          {data.body || "Edit note content in the inspector."}
        </p>
      </div>
    );
  }

  const icon =
    data.kind === "actor" ? UserIcon : data.kind === "state" ? PinIcon : ServerIcon;
  const shapeClass = data.kind === "state" ? "rounded-full" : "rounded-xl";

  return (
    <div
      className={`group relative min-w-[196px] max-w-[280px] border bg-card px-3.5 py-2.5 text-foreground transition-colors ${shapeClass}`}
      style={{
        borderColor: selected ? "var(--brand-purple)" : "var(--border)",
        boxShadow: selected ? "0 0 0 2px var(--brand-purple-soft)" : "var(--shadow-xs)",
      }}
    >
      <Handle id="top" type="source" position={Position.Top} className={handleCls} />
      <Handle id="right" type="source" position={Position.Right} className={handleCls} />
      <Handle id="bottom" type="source" position={Position.Bottom} className={handleCls} />
      <Handle id="left" type="source" position={Position.Left} className={handleCls} />

      <div className="flex items-start gap-2.5">
        <div
          className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: accent.softBg, color: accent.hex }}
        >
          <AppIcon icon={icon} size={14} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            {data.stereotype ? (
              <span
                className="font-mono text-[11px] font-medium"
                style={{ color: accent.hex }}
              >
                «{data.stereotype}»
              </span>
            ) : null}
            {data.locked ? (
              <AppIcon
                icon={LockCloseIcon}
                size={12}
                label="Locked"
                className="ml-auto text-muted-foreground"
              />
            ) : null}
          </div>
          <div className="truncate font-heading text-xs font-semibold leading-tight">
            {data.name || "Node"}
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

export function GroupFrameNode({ data, selected }: NodeProps<LldNode>) {
  const accent = ACCENT_META[data.accent] ?? ACCENT_META.slate;
  return (
    <div
      className="h-full w-full rounded-2xl border border-dashed p-3"
      style={{
        borderColor: selected ? "var(--brand-purple)" : accent.border,
        backgroundColor: accent.softBg,
      }}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={220}
        minHeight={140}
        lineStyle={{ borderColor: "var(--brand-purple)" }}
        handleStyle={{
          backgroundColor: "var(--brand-purple)",
          borderColor: "var(--card)",
        }}
      />
      <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-medium text-foreground">
        {data.stereotype ? (
          <span className="font-mono text-[11px]" style={{ color: accent.hex }}>
            «{data.stereotype}»
          </span>
        ) : null}
        <span>{data.name || "Boundary"}</span>
      </div>
    </div>
  );
}
