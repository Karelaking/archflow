"use client";

import {
  Code2,
  LayoutTemplate,
  Network,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { PALETTE_ITEMS } from "@/src/lib/nodeFactory";
import { LLD_TEMPLATES } from "@/src/lib/templates";
import { useDiagramStore } from "@/src/store/useDiagramStore";

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  run: () => void;
}

export function CommandPalette() {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState("");

  const open = useDiagramStore((s) => s.commandOpen);
  const setOpen = useDiagramStore((s) => s.setCommandOpen);
  const pages = useDiagramStore((s) => s.pages);
  const activePageId = useDiagramStore((s) => s.activePageId);
  const addNode = useDiagramStore((s) => s.addNode);
  const applyAutoLayout = useDiagramStore((s) => s.applyAutoLayout);
  const loadTemplate = useDiagramStore((s) => s.loadTemplate);
  const setCodeDrawerOpen = useDiagramStore((s) => s.setCodeDrawerOpen);
  const setImportOpen = useDiagramStore((s) => s.setImportOpen);
  const setActivePage = useDiagramStore((s) => s.setActivePage);
  const addPage = useDiagramStore((s) => s.addPage);
  const requestFocusNode = useDiagramStore((s) => s.requestFocusNode);
  const clearActivePage = useDiagramStore((s) => s.clearActivePage);

  const activePage = pages.find((p) => p.id === activePageId) ?? pages[0];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      window.setTimeout(() => inputRef.current?.focus(), 0);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback light dismiss for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  const items = useMemo<CommandItem[]>(() => {
    const list: CommandItem[] = [
      {
        id: "layout-tb",
        group: "Actions",
        label: "Auto-layout diagram (Top → Bottom)",
        run: () => applyAutoLayout("TB"),
      },
      {
        id: "layout-lr",
        group: "Actions",
        label: "Auto-layout diagram (Left → Right)",
        run: () => applyAutoLayout("LR"),
      },
      {
        id: "toggle-code",
        group: "Actions",
        label: "Open Code & Mermaid Generator",
        run: () => setCodeDrawerOpen(true),
      },
      {
        id: "import-json",
        group: "Actions",
        label: "Import ArchFlow JSON Workspace",
        run: () => setImportOpen(true),
      },
      {
        id: "new-page",
        group: "Actions",
        label: "Create New Diagram Page",
        run: () => addPage(),
      },
      {
        id: "clear-page",
        group: "Actions",
        label: "Clear Current Page",
        run: () => clearActivePage(),
      },
      ...PALETTE_ITEMS.map((p) => ({
        id: `add-${p.kind}`,
        group: "Insert Element",
        label: `Add ${p.label}`,
        hint: p.subtitle,
        run: () => addNode(p.kind, { x: 260, y: 180 }),
      })),
      ...LLD_TEMPLATES.map((t) => ({
        id: `tpl-${t.id}`,
        group: "Templates & Patterns",
        label: `Load ${t.name}`,
        hint: t.category,
        run: () => loadTemplate(t.id, "new-page"),
      })),
      ...pages.map((p) => ({
        id: `page-${p.id}`,
        group: "Pages",
        label: `Switch to "${p.name}"`,
        run: () => setActivePage(p.id),
      })),
      ...activePage.nodes.map((n) => ({
        id: `jump-${n.id}`,
        group: "Jump to Element",
        label: n.data.name || n.data.kind,
        hint: n.data.kind,
        run: () => requestFocusNode(n.id),
      })),
    ];
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q) ||
        (i.hint?.toLowerCase().includes(q) ?? false)
    );
  }, [
    activePage.nodes,
    addNode,
    addPage,
    applyAutoLayout,
    clearActivePage,
    loadTemplate,
    pages,
    query,
    requestFocusNode,
    setActivePage,
    setCodeDrawerOpen,
    setImportOpen,
  ]);

  const iconForGroup = (group: string) => {
    if (group === "Insert Element") return Plus;
    if (group === "Templates & Patterns") return LayoutTemplate;
    if (group === "Jump to Element") return Network;
    if (group === "Actions") return Code2;
    return Upload;
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cmd-palette-title"
      {...({ closedby: "any" } as Record<string, unknown>)}
      onClose={() => {
        setOpen(false);
        setQuery("");
        if (dialogRef.current) dialogRef.current.returnValue = "";
      }}
      className="af-modal m-auto w-full max-w-lg rounded-xl border border-border bg-surface p-0 text-foreground shadow-2xl"
    >
      <div className="flex items-center gap-2 border-b border-border px-3.5 py-2.5">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
        <h1 id="cmd-palette-title" className="sr-only">
          Command Palette
        </h1>
        <input
          ref={inputRef}
          autoFocus
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search commands, elements, templates, nodes…"
          className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close command palette"
          className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="af-scroll max-h-80 overflow-y-auto p-2">
        {items.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            No matching commands found.
          </div>
        ) : (
          items.map((item) => {
            const Icon =
              item.id === "clear-page" ? Trash2 : iconForGroup(item.group);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  item.run();
                  dialogRef.current?.close();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors hover:bg-accent"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span className="flex-1 truncate font-medium text-foreground">
                  {item.label}
                </span>
                <span className="shrink-0 rounded bg-surface-elevated px-1.5 py-0.5 text-[10px] text-muted-foreground">
                  {item.hint || item.group}
                </span>
              </button>
            );
          })
        )}
      </div>
    </dialog>
  );
}
