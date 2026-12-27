"use client";

import {
  CircleDot,
  Database,
  Frame,
  LayoutTemplate,
  ListOrdered,
  PanelLeftClose,
  Server,
  Shapes,
  StickyNote,
  User,
} from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { PALETTE_ITEMS } from "@/src/lib/nodeFactory";
import { LLD_TEMPLATES } from "@/src/lib/templates";
import { useDiagramStore } from "@/src/store/useDiagramStore";
import { ACCENT_META, type AccentColor, type LldNodeKind } from "@/src/types/lld";

const KIND_ACCENT: Record<LldNodeKind, AccentColor> = {
  class: "indigo",
  interface: "sky",
  abstract: "violet",
  enum: "amber",
  table: "emerald",
  service: "cyan",
  actor: "rose",
  state: "amber",
  note: "amber",
  frame: "slate",
};

function PaletteBadge({ kind }: { kind: LldNodeKind }) {
  const accent = ACCENT_META[KIND_ACCENT[kind]];

  if (kind === "class") {
    return (
      <div
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border-l-[3px] font-mono text-[11px] font-bold"
        style={{
          backgroundColor: accent.softBg,
          borderColor: accent.hex,
          color: accent.hex,
        }}
      >
        C
      </div>
    );
  }
  if (kind === "interface") {
    return (
      <div
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-[1.5px] border-dashed font-mono text-[11px] font-bold"
        style={{ borderColor: accent.hex, color: accent.hex }}
      >
        I
      </div>
    );
  }
  if (kind === "abstract") {
    return (
      <div
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[1.5px] border-dashed font-mono text-[11px] font-bold italic"
        style={{
          borderColor: accent.hex,
          backgroundColor: accent.softBg,
          color: accent.hex,
        }}
      >
        A
      </div>
    );
  }

  const Icon =
    kind === "enum"
      ? ListOrdered
      : kind === "table"
        ? Database
        : kind === "service"
          ? Server
          : kind === "actor"
            ? User
            : kind === "state"
              ? CircleDot
              : kind === "note"
                ? StickyNote
                : Frame;

  return (
    <div
      className={`flex h-7 w-7 shrink-0 items-center justify-center ${
        kind === "state" ? "rounded-full" : kind === "frame" ? "rounded-md border border-dashed" : "rounded-md"
      }`}
      style={{
        backgroundColor: accent.softBg,
        color: accent.hex,
        borderColor: kind === "frame" ? accent.border : undefined,
      }}
    >
      <Icon className="h-3.5 w-3.5" />
    </div>
  );
}

export function LeftPalette() {
  const [tab, setTab] = useState<"shapes" | "templates">("shapes");
  const insertCountRef = useRef(0);
  const leftOpen = useDiagramStore((s) => s.leftOpen);
  const setLeftOpen = useDiagramStore((s) => s.setLeftOpen);
  const addNode = useDiagramStore((s) => s.addNode);
  const loadTemplate = useDiagramStore((s) => s.loadTemplate);

  if (!leftOpen) return null;

  const groups: Array<"UML" | "Data" | "Architecture" | "Annotate"> = [
    "UML",
    "Data",
    "Architecture",
    "Annotate",
  ];

  const onDragStart = (event: DragEvent<HTMLButtonElement>, kind: LldNodeKind) => {
    event.dataTransfer.setData("application/archflow-node", kind);
    event.dataTransfer.effectAllowed = "move";
  };

  const quickAdd = (kind: LldNodeKind) => {
    const step = (insertCountRef.current++ % 6) * 28;
    addNode(kind, { x: 220 + step, y: 140 + step });
  };

  return (
    <aside
      aria-label="Diagram palette"
      className="flex h-full w-64 shrink-0 flex-col border-r border-border bg-surface"
    >
      <div className="flex items-center justify-between border-b border-border px-2 py-1.5">
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setTab("shapes")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              tab === "shapes"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            <Shapes className="h-3.5 w-3.5" />
            Elements
          </button>
          <button
            type="button"
            onClick={() => setTab("templates")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              tab === "templates"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            <LayoutTemplate className="h-3.5 w-3.5" />
            Templates
          </button>
        </div>
        <button
          type="button"
          onClick={() => setLeftOpen(false)}
          title="Collapse palette"
          aria-label="Collapse palette"
          className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      <div className="af-scroll flex-1 overflow-y-auto p-3">
        {tab === "shapes" ? (
          <div className="space-y-4">
            <p className="text-[11px] leading-snug text-muted-foreground">
              Drag elements onto the canvas or click to insert.
            </p>
            {groups.map((group) => (
              <section key={group}>
                <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {group}
                </h3>
                <div className="space-y-1.5">
                  {PALETTE_ITEMS.filter((i) => i.group === group).map((item) => (
                    <button
                      key={item.kind}
                      type="button"
                      draggable
                      onDragStart={(e) => onDragStart(e, item.kind)}
                      onClick={() => quickAdd(item.kind)}
                      className="flex w-full cursor-grab items-center gap-2.5 rounded-lg border border-border bg-card px-2.5 py-2 text-left transition-colors hover:border-foreground/30 hover:bg-accent active:cursor-grabbing"
                    >
                      <PaletteBadge kind={item.kind} />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-medium text-foreground">
                          {item.label}
                        </div>
                        <div className="truncate text-[10.5px] text-muted-foreground">
                          {item.subtitle}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="space-y-2.5">
            <p className="text-[11px] leading-snug text-muted-foreground">
              Starter LLD systems &amp; GoF design patterns.
            </p>
            {LLD_TEMPLATES.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-lg border border-border bg-card p-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-foreground">
                    {tpl.name}
                  </span>
                  <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[9.5px] font-medium text-muted-foreground">
                    {tpl.category}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                  {tpl.description}
                </p>
                <div className="mt-2 flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => loadTemplate(tpl.id, "new-page")}
                    className="flex-1 rounded bg-primary px-2 py-1 text-[11px] font-medium text-primary-foreground hover:opacity-90"
                  >
                    New Tab
                  </button>
                  <button
                    type="button"
                    onClick={() => loadTemplate(tpl.id, "replace")}
                    className="rounded border border-border px-2 py-1 text-[11px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    Replace
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
