"use client";

import {
  CodeIcon,
  DeleteDustbin01Icon,
  File02Icon,
  FolderIcon,
  LayerThreeIcon,
  LayoutGridStackDownIcon,
  MultipleCrossCancelIcon,
  PlusIcon,
  SearchIcon,
} from "@pikaicons/core-free";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AppIcon } from "@/components/icon";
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

/**
 * Safely renders query highlights with high-contrast <mark> elements
 * (no dangerouslySetInnerHTML).
 */
function HighlightedText({ text, query }: { text: string; query: string }): ReactNode {
  const trimmed = query.trim();
  if (!trimmed) return text;
  const lower = text.toLowerCase();
  const qLower = trimmed.toLowerCase();
  const idx = lower.indexOf(qLower);
  if (idx === -1) return text;

  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + trimmed.length);
  const after = text.slice(idx + trimmed.length);

  return (
    <>
      {before}
      <mark className="rounded bg-brand-purple/20 px-0.5 text-foreground ring-1 ring-brand-purple/25 dark:bg-brand-purple/30 dark:ring-brand-purple/40">
        {match}
      </mark>
      {after}
    </>
  );
}

export function CommandPalette() {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState("");

  const open = useDiagramStore((s) => s.commandOpen);
  const setOpen = useDiagramStore((s) => s.setCommandOpen);
  const vaults = useDiagramStore((s) => s.vaults);
  const folders = useDiagramStore((s) => s.folders);
  const files = useDiagramStore((s) => s.files);
  const pages = useDiagramStore((s) => s.pages);
  const activePageId = useDiagramStore((s) => s.activePageId);

  const addNode = useDiagramStore((s) => s.addNode);
  const applyAutoLayout = useDiagramStore((s) => s.applyAutoLayout);
  const loadTemplate = useDiagramStore((s) => s.loadTemplate);
  const setCodeDrawerOpen = useDiagramStore((s) => s.setCodeDrawerOpen);
  const setImportOpen = useDiagramStore((s) => s.setImportOpen);
  const setActivePage = useDiagramStore((s) => s.setActivePage);
  const createFile = useDiagramStore((s) => s.createFile);
  const createFolder = useDiagramStore((s) => s.createFolder);
  const switchVault = useDiagramStore((s) => s.switchVault);
  const setVaultModalOpen = useDiagramStore((s) => s.setVaultModalOpen);
  const setVaultExplorerOpen = useDiagramStore((s) => s.setVaultExplorerOpen);
  const requestFocusNode = useDiagramStore((s) => s.requestFocusNode);
  const clearActivePage = useDiagramStore((s) => s.clearActivePage);
  const setActiveView = useDiagramStore((s) => s.setActiveView);
  const refreshActiveVault = useDiagramStore((s) => s.refreshActiveVault);

  const activePage = pages.find((p) => p.id === activePageId) ?? null;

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
    const folderNameById = new Map(folders.map((f) => [f.id, f.path]));
    const list: CommandItem[] = [
      {
        id: "go-home",
        group: "Vault",
        label: "Open Home (manage files & folders)",
        run: () => setActiveView("home"),
      },
      {
        id: "refresh-vault",
        group: "Vault",
        label: "Refresh vault files from disk",
        run: () => void refreshActiveVault(),
      },
      {
        id: "new-file-root",
        group: "Vault",
        label: "New diagram file in vault root",
        run: () => createFile(undefined, null),
      },
      {
        id: "new-folder",
        group: "Vault",
        label: "Create new folder",
        run: () => {
          createFolder("New Folder", null);
          setVaultExplorerOpen(true);
        },
      },
      {
        id: "new-vault",
        group: "Vault",
        label: "Create new vault…",
        run: () => setVaultModalOpen("create"),
      },
      ...vaults.map((v) => ({
        id: `vault-${v.id}`,
        group: "Switch Vault",
        label: v.name,
        hint: "Vault",
        run: () => void switchVault(v.id),
      })),
      ...files.map((f) => ({
        id: `file-${f.id}`,
        group: "Files",
        label: f.name,
        hint: f.folderId ? (folderNameById.get(f.folderId) ?? "Folder") : "Root",
        run: () => setActivePage(f.id),
      })),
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
        id: "clear-page",
        group: "Actions",
        label: "Clear Current File",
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
      ...(activePage?.nodes ?? []).map((n) => ({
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
    activePage,
    addNode,
    applyAutoLayout,
    clearActivePage,
    createFile,
    createFolder,
    files,
    folders,
    loadTemplate,
    query,
    requestFocusNode,
    setActivePage,
    setActiveView,
    setCodeDrawerOpen,
    setImportOpen,
    setVaultExplorerOpen,
    setVaultModalOpen,
    switchVault,
    refreshActiveVault,
    vaults,
  ]);

  const iconForGroup = (group: string) => {
    if (group === "Insert Element") return PlusIcon;
    if (group === "Templates & Patterns") return LayoutGridStackDownIcon;
    if (group === "Vault" || group === "Switch Vault") return LayerThreeIcon;
    if (group === "Files") return File02Icon;
    if (group === "Actions") return CodeIcon;
    return FolderIcon;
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
      className="af-modal m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-border bg-popover p-0 text-popover-foreground shadow-lg"
    >
      <div className="flex items-center gap-2 border-b border-border px-3.5 py-2.5">
        <AppIcon icon={SearchIcon} size={15} className="text-muted-foreground" />
        <h1 id="cmd-palette-title" className="sr-only">
          Command Palette
        </h1>
        <input
          ref={inputRef}
          autoFocus
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search vaults, files, commands, elements…"
          className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close command palette"
          className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <AppIcon icon={MultipleCrossCancelIcon} size={15} />
        </button>
      </div>

      <div className="af-scroll max-h-80 overflow-y-auto p-2">
        {items.length === 0 ? (
          <div className="py-10 text-center text-xs text-muted-foreground">
            No matching commands or files found.
          </div>
        ) : (
          items.map((item) => {
            const icon =
              item.id === "clear-page" ? DeleteDustbin01Icon : iconForGroup(item.group);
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
                <AppIcon icon={icon} size={14} className="text-muted-foreground" />
                <span className="line-clamp-2 flex-1 break-words font-medium text-foreground">
                  <HighlightedText text={item.label} query={query} />
                </span>
                <span className="shrink-0 rounded-full bg-surface px-2 py-0.5 text-[11px] text-muted-foreground">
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
