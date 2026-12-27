"use client";

import type { NodeProps } from "@xyflow/react";
import { PikaIcon } from "@pikaicons/react";
import { LockCloseIcon } from "@pikaicons/core-free";
import { NodeHandles } from "@/src/components/nodes/NodeHandles";
import { ACCENT_META, type LldNode } from "@/src/types/lld";

export function AbstractClassNode({ data, selected }: NodeProps<LldNode>) {
  const accent = ACCENT_META[data.accent] ?? ACCENT_META.violet;
  const fields = data.fields ?? [];
  const methods = data.methods ?? [];

  return (
    <div
      className="group relative min-w-[236px] max-w-[340px] rounded-lg border-[1.5px] bg-card text-foreground transition-shadow"
      style={{
        borderColor: selected ? "var(--brand-purple)" : "var(--border)",
        boxShadow: selected
          ? "0 0 0 2px var(--brand-purple-soft)"
          : "var(--shadow-xs)",
      }}
    >
      <NodeHandles />

      <div
        className="flex items-center gap-2.5 rounded-t-[6px] border-b border-dashed px-3 py-2"
        style={{
          backgroundImage: `repeating-linear-gradient(-45deg, ${accent.softBg}, ${accent.softBg} 6px, transparent 6px, transparent 12px)`,
          borderBottomColor: accent.border,
        }}
      >
        <span
          aria-hidden="true"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-dashed bg-card font-mono text-[11px] font-bold italic"
          style={{ borderColor: accent.hex, color: accent.hex }}
        >
          A
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[13px] font-semibold italic leading-tight">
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
            «{data.stereotype || "abstract"}»
          </span>
        </div>
      </div>

      <div className="border-b border-dashed border-border px-3 py-1.5 font-mono text-[11px] leading-relaxed">
        {fields.length === 0 ? (
          <div className="italic text-muted-foreground">no fields</div>
        ) : (
          fields.map((f) => (
            <div
              key={f.id}
              className={`flex items-baseline gap-1.5 truncate ${
                f.isStatic ? "underline decoration-muted-foreground" : ""
              }`}
            >
              <span className="w-3 shrink-0 font-semibold" style={{ color: accent.hex }}>
                {f.visibility}
              </span>
              <span className="text-foreground">
                {f.isReadonly ? "readonly " : ""}
                {f.name}
              </span>
              <span className="text-muted-foreground">:</span>
              <span className="truncate text-muted-foreground">{f.type}</span>
            </div>
          ))
        )}
      </div>

      <div className="px-3 py-1.5 font-mono text-[11px] leading-relaxed">
        {methods.length === 0 ? (
          <div className="italic text-muted-foreground">no methods</div>
        ) : (
          methods.map((m) => (
            <div
              key={m.id}
              className={`flex items-baseline gap-1.5 truncate ${
                m.isStatic ? "underline decoration-muted-foreground" : ""
              } ${m.isAbstract ? "italic" : ""}`}
            >
              <span className="w-3 shrink-0 font-semibold" style={{ color: accent.hex }}>
                {m.visibility}
              </span>
              <span className="truncate text-foreground">
                {m.name}({m.params})
              </span>
              <span className="text-muted-foreground">:</span>
              <span className="shrink-0 text-muted-foreground">{m.returnType}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
