"use client";

import {
  Box,
  CircleDot,
  Database,
  FileCode2,
  Frame,
  LayoutTemplate,
  ListOrdered,
  PanelLeftClose,
  Shapes,
  Sparkles,
  StickyNote,
  User,
} from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { PALETTE_ITEMS } from "@/src/lib/nodeFactory";
import { LLD_TEMPLATES } from "@/src/lib/templates";
import { useDiagramStore } from "@/src/store/useDiagramStore";
import type { LldNodeKind } from "@/src/types/lld";

function iconForKind(kind: LldNodeKind) {
  switch (kind) {
    case "class":
      return Box;
    case "interface":
      return FileCode2;
    case "abstract":
      return Sparkles;
    case "enum":
      return ListOrdered;
    case "table":
      return Database;
    case "service":
      return Box;
    case "actor":
      return User;
    case "state":
      return CircleDot;
    case "note":
      return StickyNote;
    case "frame":
      return Frame;
  }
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
                ? "bg-primary-soft text-primary"
                : "text-foreground-secondary hover:bg-accent hover:text-foreground"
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
                ? "bg-primary-soft text-primary"
                : "text-foreground-secondary hover:bg-accent hover:text-foreground"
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
                  {PALETTE_ITEMS.filter((i) => i.group === group).map((item) => {
                    const Icon = iconForKind(item.kind);
                    return (
                      <button
                        key={item.kind}
                        type="button"
                        draggable
                        onDragStart={(e) => onDragStart(e, item.kind)}
                        onClick={() => quickAdd(item.kind)}
                        className="flex w-full cursor-grab items-center gap-2.5 rounded-lg border border-border bg-card px-2.5 py-2 text-left transition-colors hover:border-primary/60 hover:bg-accent active:cursor-grabbing"
                      >
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-foreground">
                            {item.label}
                          </div>
                          <div className="truncate text-[10.5px] text-muted-foreground">
                            {item.subtitle}
                          </div>
                        </div>
                      </button>
                    );
                  })}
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
                  <span className="shrink-0 rounded bg-surface-elevated px-1.5 py-0.5 text-[9.5px] font-medium text-muted-foreground">
                    {tpl.category}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-foreground-secondary">
                  {tpl.description}
                </p>
                <div className="mt-2 flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => loadTemplate(tpl.id, "new-page")}
                    className="flex-1 rounded bg-primary-soft px-2 py-1 text-[11px] font-medium text-primary hover:opacity-90"
                  >
                    New Tab
                  </button>
                  <button
                    type="button"
                    onClick={() => loadTemplate(tpl.id, "replace")}
                    className="rounded border border-border px-2 py-1 text-[11px] font-medium text-foreground-secondary hover:bg-accent hover:text-foreground"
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
