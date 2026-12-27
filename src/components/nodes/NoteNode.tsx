"use client";

import type { NodeProps } from "@xyflow/react";
import { PikaIcon } from "@pikaicons/react";
import { FileIcon } from "@pikaicons/core-free";
import { NodeHandles } from "@/src/components/nodes/NodeHandles";
import { ACCENT_META, type LldNode } from "@/src/types/lld";

export function NoteNode({ data, selected }: NodeProps<LldNode>) {
  const accent = ACCENT_META[data.accent] ?? ACCENT_META.amber;

  return (
    <div
      className="group relative min-w-[205px] max-w-[270px] text-foreground transition-shadow"
      style={{
        boxShadow: selected ? "0 0 0 2px var(--brand-purple-soft)" : undefined,
      }}
    >
      <NodeHandles />
      <div
        className="relative rounded-bl-lg rounded-br-lg rounded-tl-lg px-3.5 py-3 pr-7"
        style={{
          backgroundColor: accent.softBg,
          clipPath: "polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 0 100%)",
          boxShadow: selected
            ? `inset 0 0 0 2px ${accent.hex}`
            : `inset 0 0 0 1px ${accent.border}`,
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 22 22"
          className="pointer-events-none absolute right-0 top-0 h-[22px] w-[22px]"
        >
          <path d="M0 0 L0 22 L22 22 Z" fill={accent.border} opacity="0.55" />
          <path d="M0 22 L22 22 L0 0 Z" fill={accent.hex} opacity="0.22" />
        </svg>

        <div className="mb-1.5 flex items-center gap-1.5">
          <PikaIcon icon={FileIcon} className="h-3.5 w-3.5 shrink-0" style={{ color: accent.hex }} />
          <span className="truncate text-[11.5px] font-bold" style={{ color: accent.hex }}>
            {data.name || "Note"}
          </span>
        </div>
        <p className="whitespace-pre-wrap text-[11.5px] leading-relaxed text-foreground">
          {data.body || "Double-click or edit in the inspector."}
        </p>
      </div>
    </div>
  );
}
