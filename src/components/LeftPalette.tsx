"use client";

import {
  BurgerMenuThreeIcon,
  DatabaseIcon,
  File02Icon,
  LayerThreeIcon,
  LayoutGridStackDownIcon,
  MultipleCrossCancelIcon,
  PencilEditIcon,
  PinIcon,
  ServerIcon,
  SparkleAi01Icon,
  ThreeDObjectCubeIcon,
  UserIcon,
} from "@pikaicons/core-free";
import { useRef, useState, type DragEvent } from "react";
import { AppIcon } from "@/components/icon";
import { PALETTE_ITEMS } from "@/src/lib/nodeFactory";
import { LLD_TEMPLATES } from "@/src/lib/templates";
import { useDiagramStore } from "@/src/store/useDiagramStore";
import type { LldNodeKind } from "@/src/types/lld";

function iconForKind(kind: LldNodeKind) {
  switch (kind) {
    case "class":
      return ThreeDObjectCubeIcon;
    case "interface":
      return File02Icon;
    case "abstract":
      return SparkleAi01Icon;
    case "enum":
      return BurgerMenuThreeIcon;
    case "table":
      return DatabaseIcon;
    case "service":
      return ServerIcon;
    case "actor":
      return UserIcon;
    case "state":
      return PinIcon;
    case "note":
      return PencilEditIcon;
    case "frame":
      return LayerThreeIcon;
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
      className="absolute inset-y-0 left-0 z-20 flex h-full w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:static"
    >
      <div className="flex items-center justify-between border-b border-sidebar-border px-2.5 py-2">
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setTab("shapes")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              tab === "shapes"
                ? "bg-brand-purple-soft text-brand-purple"
                : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
            }`}
          >
            <AppIcon icon={LayerThreeIcon} size={13} />
            Elements
          </button>
          <button
            type="button"
            onClick={() => setTab("templates")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              tab === "templates"
                ? "bg-brand-purple-soft text-brand-purple"
                : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
            }`}
          >
            <AppIcon icon={LayoutGridStackDownIcon} size={13} />
            Templates
          </button>
        </div>
        <button
          type="button"
          onClick={() => setLeftOpen(false)}
          title="Close palette"
          aria-label="Close palette"
          className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
        >
          <AppIcon icon={MultipleCrossCancelIcon} size={15} />
        </button>
      </div>

      <div className="af-scroll flex-1 overflow-y-auto p-3">
        {tab === "shapes" ? (
          <div className="flex flex-col gap-4">
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Drag elements onto the canvas or click to insert.
            </p>
            {groups.map((group) => (
              <section key={group} className="flex flex-col gap-1.5">
                <h3 className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  {group}
                </h3>
                <div className="flex flex-col gap-1.5">
                  {PALETTE_ITEMS.filter((i) => i.group === group).map((item) => {
                    const icon = iconForKind(item.kind);
                    return (
                      <button
                        key={item.kind}
                        type="button"
                        draggable
                        onDragStart={(e) => onDragStart(e, item.kind)}
                        onClick={() => quickAdd(item.kind)}
                        className="flex w-full cursor-grab items-center gap-2.5 rounded-xl border border-border bg-card px-2.5 py-2 text-left transition-colors hover:border-brand-purple/40 hover:bg-accent active:cursor-grabbing"
                      >
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-surface text-foreground">
                          <AppIcon icon={icon} size={14} />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-foreground">
                            {item.label}
                          </div>
                          <div className="truncate text-[11px] text-muted-foreground">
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
          <div className="flex flex-col gap-2.5">
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Starter LLD systems and GoF design patterns.
            </p>
            {LLD_TEMPLATES.map((tpl) => (
              <div
                key={tpl.id}
                className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-foreground">
                    {tpl.name}
                  </span>
                  <span className="shrink-0 rounded-full bg-surface px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {tpl.category}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  {tpl.description}
                </p>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => loadTemplate(tpl.id, "new-page")}
                    className="flex-1 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    New file
                  </button>
                  <button
                    type="button"
                    onClick={() => loadTemplate(tpl.id, "replace")}
                    className="rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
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
