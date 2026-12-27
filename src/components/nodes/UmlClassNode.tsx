"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Lock } from "lucide-react";
import { ACCENT_META, type LldNode } from "@/src/types/lld";

function Handles() {
  const cls =
    "!h-2.5 !w-2.5 !rounded-full !border-2 !border-surface !bg-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100";
  return (
    <>
      <Handle id="top" type="source" position={Position.Top} className={cls} />
      <Handle id="right" type="source" position={Position.Right} className={cls} />
      <Handle id="bottom" type="source" position={Position.Bottom} className={cls} />
      <Handle id="left" type="source" position={Position.Left} className={cls} />
    </>
  );
}

export function UmlClassNode({ data, selected }: NodeProps<LldNode>) {
  const accent = ACCENT_META[data.accent] ?? ACCENT_META.indigo;
  const fields = data.fields ?? [];
  const methods = data.methods ?? [];
  const values = data.values ?? [];

  const stereotypeLabel =
    data.stereotype ||
    (data.kind === "interface"
      ? "interface"
      : data.kind === "abstract"
        ? "abstract"
        : data.kind === "enum"
          ? "enum"
          : undefined);

  return (
    <div
      className="group relative min-w-[230px] max-w-[340px] rounded-lg border bg-card text-foreground shadow-sm transition-shadow"
      style={{
        borderColor: selected ? accent.hex : "var(--border)",
        boxShadow: selected
          ? `0 0 0 2px ${accent.border}, 0 8px 24px -8px rgba(0,0,0,0.35)`
          : "0 2px 10px -4px rgba(0,0,0,0.22)",
      }}
    >
      <Handles />

      {/* Header */}
      <div
        className="flex flex-col items-center rounded-t-[7px] border-b px-3 py-2 text-center"
        style={{
          backgroundColor: accent.softBg,
          borderBottomColor: "var(--border)",
        }}
      >
        <div className="flex w-full items-center justify-center gap-1.5">
          {stereotypeLabel ? (
            <span
              className="font-mono text-[10px] font-medium tracking-wide"
              style={{ color: accent.hex }}
            >
              «{stereotypeLabel}»
            </span>
          ) : null}
          {data.locked ? (
            <Lock className="h-3 w-3 shrink-0 text-muted-foreground" aria-label="Locked" />
          ) : null}
        </div>
        <div
          className={`truncate font-semibold leading-tight text-[13px] ${
            data.kind === "abstract" ? "italic" : ""
          }`}
        >
          {data.name || "Untitled"}
        </div>
      </div>

      {/* Enum Values */}
      {data.kind === "enum" ? (
        <div className="px-3 py-2 font-mono text-[11px] leading-relaxed">
          {values.length === 0 ? (
            <div className="italic text-muted-foreground">No values</div>
          ) : (
            values.map((val, idx) => (
              <div key={`${val}-${idx}`} className="truncate text-foreground-secondary">
                {val}
              </div>
            ))
          )}
        </div>
      ) : (
        <>
          {/* Fields compartment */}
          {fields.length > 0 || data.kind !== "interface" ? (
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
                    <span
                      className="w-3 shrink-0 font-semibold"
                      style={{ color: accent.hex }}
                    >
                      {f.visibility}
                    </span>
                    <span className="text-foreground">
                      {f.isReadonly ? "readonly " : ""}
                      {f.name}
                    </span>
                    <span className="text-muted-foreground">:</span>
                    <span className="truncate text-foreground-secondary">
                      {f.type}
                    </span>
                  </div>
                ))
              )}
            </div>
          ) : null}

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
                  } ${m.isAbstract || data.kind === "interface" ? "italic" : ""}`}
                >
                  <span
                    className="w-3 shrink-0 font-semibold"
                    style={{ color: accent.hex }}
                  >
                    {m.visibility}
                  </span>
                  <span className="truncate text-foreground">
                    {m.name}({m.params})
                  </span>
                  <span className="text-muted-foreground">:</span>
                  <span className="shrink-0 text-foreground-secondary">
                    {m.returnType}
                  </span>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
