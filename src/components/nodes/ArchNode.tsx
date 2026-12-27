"use client";

import { Handle, NodeResizer, Position, type NodeProps } from "@xyflow/react";
import { Box, CircleDot, Lock, StickyNote, User } from "lucide-react";
import { ACCENT_META, type LldNode } from "@/src/types/lld";

export function ArchNode({ data, selected }: NodeProps<LldNode>) {
  const accent = ACCENT_META[data.accent] ?? ACCENT_META.cyan;
  const handleCls =
    "!h-2.5 !w-2.5 !rounded-full !border-2 !border-surface !bg-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100";

  if (data.kind === "note") {
    return (
      <div
        className="group relative min-w-[200px] max-w-[280px] rounded-lg border px-3 py-2.5 text-foreground shadow-sm"
        style={{
          backgroundColor: accent.softBg,
          borderColor: selected ? accent.hex : accent.border,
          backdropFilter: "blur(6px)",
        }}
      >
        <Handle id="top" type="source" position={Position.Top} className={handleCls} />
        <Handle id="right" type="source" position={Position.Right} className={handleCls} />
        <Handle id="bottom" type="source" position={Position.Bottom} className={handleCls} />
        <Handle id="left" type="source" position={Position.Left} className={handleCls} />
        <div className="mb-1 flex items-center gap-1.5">
          <StickyNote className="h-3.5 w-3.5 shrink-0" style={{ color: accent.hex }} />
          <span className="truncate text-[12px] font-semibold">{data.name || "Note"}</span>
        </div>
        <p className="whitespace-pre-wrap text-[11.5px] leading-relaxed text-foreground-secondary">
          {data.body || "Double-click or edit in the inspector."}
        </p>
      </div>
    );
  }

  const Icon =
    data.kind === "actor" ? User : data.kind === "state" ? CircleDot : Box;
  const shapeClass = data.kind === "state" ? "rounded-full" : "rounded-lg";

  return (
    <div
      className={`group relative min-w-[190px] max-w-[280px] border bg-card px-3.5 py-2.5 text-foreground shadow-sm ${shapeClass}`}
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

      <div className="flex items-start gap-2.5">
        <div
          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
          style={{ backgroundColor: accent.softBg, color: accent.hex }}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            {data.stereotype ? (
              <span
                className="font-mono text-[10px] font-medium"
                style={{ color: accent.hex }}
              >
                «{data.stereotype}»
              </span>
            ) : null}
            {data.locked ? (
              <Lock className="ml-auto h-3 w-3 shrink-0 text-muted-foreground" aria-label="Locked" />
            ) : null}
          </div>
          <div className="truncate text-[13px] font-semibold leading-tight">
            {data.name || "Node"}
          </div>
          {data.description ? (
            <p className="mt-1 line-clamp-3 text-[11px] leading-snug text-foreground-secondary">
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
      className="h-full w-full rounded-xl border-2 border-dashed p-3"
      style={{
        borderColor: selected ? accent.hex : accent.border,
        backgroundColor: accent.softBg,
      }}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={220}
        minHeight={140}
        lineStyle={{ borderColor: accent.hex }}
        handleStyle={{ backgroundColor: accent.hex, borderColor: "var(--surface)" }}
      />
      <div className="inline-flex items-center gap-1.5 rounded-md bg-surface/90 px-2 py-0.5 text-[11px] font-semibold text-foreground">
        {data.stereotype ? (
          <span className="font-mono text-[10px]" style={{ color: accent.hex }}>
            «{data.stereotype}»
          </span>
        ) : null}
        <span>{data.name || "Boundary"}</span>
      </div>
    </div>
  );
}
