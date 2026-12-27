"use client";

import type { NodeProps } from "@xyflow/react";
import { PikaIcon } from "@pikaicons/react";
import { LockCloseIcon } from "@pikaicons/core-free";
import { NodeHandles } from "@/src/components/nodes/NodeHandles";
import { ACCENT_META, type LldNode } from "@/src/types/lld";

export function ClassNode({ data, selected }: NodeProps<LldNode>) {
  const accent = ACCENT_META[data.accent] ?? ACCENT_META.indigo;
  const fields = data.fields ?? [];
  const methods = data.methods ?? [];

  return (
    <div
      className="group relative min-w-[236px] max-w-[340px] rounded-md border-[1.5px] bg-card text-foreground transition-shadow"
      style={{
        borderTopColor: selected ? "var(--brand-purple)" : "var(--border)",
        borderRightColor: selected ? "var(--brand-purple)" : "var(--border)",
        borderBottomColor: selected ? "var(--brand-purple)" : "var(--border)",
        borderLeftWidth: 4,
        borderLeftColor: selected ? "var(--brand-purple)" : accent.hex,
        boxShadow: selected
          ? "0 0 0 2px var(--brand-purple-soft)"
          : "var(--shadow-xs)",
      }}
    >
      <NodeHandles />

      {/* Header */}
      <div
        className="flex items-center gap-2.5 rounded-tr-[4px] border-b border-border px-3 py-2"
        style={{ backgroundColor: accent.softBg }}
      >
        <span
          aria-hidden="true"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border font-mono text-[11px] font-bold"
          style={{
            backgroundColor: accent.softBg,
            borderColor: accent.border,
            color: accent.hex,
          }}
        >
          C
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
          {data.stereotype ? (
            <span
              className="mt-0.5 inline-block font-mono text-[11px] font-semibold leading-tight tracking-wide"
              style={{ color: accent.hex }}
            >
              «{data.stereotype}»
            </span>
          ) : null}
        </div>
      </div>

      {/* Fields compartment */}
      <div className="border-b border-border px-3 py-1.5 font-mono text-[11px] leading-relaxed">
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

      {/* Methods compartment */}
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
