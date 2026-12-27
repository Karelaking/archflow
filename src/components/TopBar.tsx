"use client";

import {
  AlertTriangle,
  Check,
  ChevronDown,
  Code2,
  Download,
  FilePlus2,
  LayoutGrid,
  Magnet,
  MoreHorizontal,
  Network,
  PanelLeft,
  PanelRight,
  Pencil,
  Redo2,
  Search,
  Trash2,
  Undo2,
  Upload,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef, useState } from "react";
import { ModeToggle } from "@/components/mode-toggle";
import { generateCode } from "@/src/lib/codegen";
import {
  downloadTextFile,
  exportCanvasAsImage,
  serializeDocument,
} from "@/src/lib/export";
import { lintDiagram } from "@/src/lib/linter";
import { useDiagramStore } from "@/src/store/useDiagramStore";

interface TopBarProps {
  canvasContainerRef: React.RefObject<HTMLDivElement | null>;
}

type OpenMenu = "pages" | "export" | "more" | null;

export function TopBar({ canvasContainerRef }: TopBarProps) {
  const { resolvedTheme } = useTheme();
  const headerRef = useRef<HTMLElement | null>(null);

  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const pages = useDiagramStore((s) => s.pages);
  const activePageId = useDiagramStore((s) => s.activePageId);
  const setActivePage = useDiagramStore((s) => s.setActivePage);
  const addPage = useDiagramStore((s) => s.addPage);
  const renamePage = useDiagramStore((s) => s.renamePage);
  const deletePage = useDiagramStore((s) => s.deletePage);
  const pastCount = useDiagramStore((s) => s.past.length);
  const futureCount = useDiagramStore((s) => s.future.length);
  const undo = useDiagramStore((s) => s.undo);
  const redo = useDiagramStore((s) => s.redo);
  const applyAutoLayout = useDiagramStore((s) => s.applyAutoLayout);
  const snapToGrid = useDiagramStore((s) => s.snapToGrid);
  const toggleSnapToGrid = useDiagramStore((s) => s.toggleSnapToGrid);
  const leftOpen = useDiagramStore((s) => s.leftOpen);
  const setLeftOpen = useDiagramStore((s) => s.setLeftOpen);
  const rightOpen = useDiagramStore((s) => s.rightOpen);
  const setRightOpen = useDiagramStore((s) => s.setRightOpen);
  const codeDrawerOpen = useDiagramStore((s) => s.codeDrawerOpen);
  const setCodeDrawerOpen = useDiagramStore((s) => s.setCodeDrawerOpen);
  const setCommandOpen = useDiagramStore((s) => s.setCommandOpen);
  const setImportOpen = useDiagramStore((s) => s.setImportOpen);
  const setSelection = useDiagramStore((s) => s.setSelection);

  const activePage = pages.find((p) => p.id === activePageId) ?? pages[0];
  const issueCount = useMemo(
    () =>
      lintDiagram(activePage.nodes, activePage.edges).filter(
        (d) => d.severity === "error" || d.severity === "warning"
      ).length,
    [activePage.nodes, activePage.edges]
  );

  // Close open dropdown menu on outside click or Escape
  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu]);

  const handleExportImage = async (format: "png" | "svg") => {
    setOpenMenu(null);
    const el = canvasContainerRef.current?.querySelector(".react-flow") as HTMLElement | null;
    if (!el) return;
    try {
      const bg =
        getComputedStyle(document.documentElement).getPropertyValue("--background").trim() ||
        (resolvedTheme === "dark" ? "#0c0e14" : "#f6f7fa");
      const safeName =
        activePage.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "archflow";
      await exportCanvasAsImage(el, format, safeName, bg);
      setExportStatus(`Saved .${format}`);
      window.setTimeout(() => setExportStatus(null), 1800);
    } catch {
      setExportStatus("Export failed");
      window.setTimeout(() => setExportStatus(null), 2000);
    }
  };

  const handleExportJson = () => {
    setOpenMenu(null);
    downloadTextFile(
      "archflow-workspace.json",
      serializeDocument(pages, activePageId),
      "application/json"
    );
  };

  const handleExportMermaid = () => {
    setOpenMenu(null);
    const safeName =
      activePage.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "diagram";
    downloadTextFile(
      `${safeName}.mmd`,
      generateCode("mermaid", activePage.nodes, activePage.edges),
      "text/plain"
    );
  };

  const commitRename = () => {
    if (editingPageId) renamePage(editingPageId, draftName);
    setEditingPageId(null);
  };

  const ghostBtn =
    "inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40";
  const menuItemCls =
    "flex w-full items-center justify-between gap-4 rounded-md px-2.5 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-40";

  return (
    <header
      ref={headerRef}
      className="relative z-40 flex h-11 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/95 px-3 backdrop-blur"
    >
      {/* Left: Sidebar toggle, brand mark, active page switcher */}
      <div className="flex min-w-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => setLeftOpen(!leftOpen)}
          title={leftOpen ? "Hide elements panel" : "Show elements panel"}
          aria-label={leftOpen ? "Hide elements panel" : "Show elements panel"}
          aria-pressed={leftOpen}
          className={`${ghostBtn} h-7 w-7 justify-center px-0 ${
            leftOpen ? "text-foreground" : ""
          }`}
        >
          <PanelLeft className="h-3.5 w-3.5" />
        </button>

        <div
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary text-[11px] font-bold text-primary-foreground"
          title="ArchFlow"
        >
          A
        </div>

        <span className="text-border select-none" aria-hidden="true">
          /
        </span>

        {/* Active page dropdown switcher */}
        <div className="relative min-w-0">
          {editingPageId === activePage.id && openMenu !== "pages" ? (
            <input
              autoFocus
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitRename();
                else if (e.key === "Escape") setEditingPageId(null);
              }}
              className="h-7 w-40 rounded-md border border-ring bg-surface px-2 text-xs font-medium text-foreground focus:outline-none"
            />
          ) : (
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={openMenu === "pages"}
              onClick={() => setOpenMenu(openMenu === "pages" ? null : "pages")}
              onDoubleClick={() => {
                setOpenMenu(null);
                setDraftName(activePage.name);
                setEditingPageId(activePage.id);
              }}
              title="Switch diagram (double-click to rename)"
              className="inline-flex h-7 max-w-[200px] items-center gap-1 rounded-md px-2 text-xs font-semibold text-foreground transition-colors hover:bg-accent"
            >
              <span className="truncate">{activePage.name}</span>
              <ChevronDown className="h-3 w-3 shrink-0 text-muted-foreground" />
            </button>
          )}

          {openMenu === "pages" ? (
            <div
              role="menu"
              aria-label="Diagram pages"
              className="absolute left-0 top-9 w-60 rounded-lg border border-border bg-popover p-1.5 text-popover-foreground shadow-lg"
            >
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Pages ({pages.length})
              </div>
              <div className="af-scroll max-h-64 space-y-0.5 overflow-y-auto">
                {pages.map((p) => {
                  const isActive = p.id === activePageId;
                  return (
                    <div
                      key={p.id}
                      className={`group flex items-center gap-1 rounded-md px-1.5 py-1 text-xs transition-colors ${
                        isActive ? "bg-accent font-medium text-foreground" : "hover:bg-accent/60"
                      }`}
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setActivePage(p.id);
                          setOpenMenu(null);
                        }}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        <Check
                          className={`h-3 w-3 shrink-0 ${
                            isActive ? "opacity-100 text-foreground" : "opacity-0"
                          }`}
                        />
                        <span className="truncate">{p.name}</span>
                      </button>
                      <button
                        type="button"
                        title="Rename page"
                        aria-label={`Rename ${p.name}`}
                        onClick={() => {
                          setOpenMenu(null);
                          setActivePage(p.id);
                          setDraftName(p.name);
                          setEditingPageId(p.id);
                        }}
                        className="rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-background hover:text-foreground group-hover:opacity-100"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      {pages.length > 1 ? (
                        <button
                          type="button"
                          title="Delete page"
                          aria-label={`Delete ${p.name}`}
                          onClick={() => deletePage(p.id)}
                          className="rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-background hover:text-destructive group-hover:opacity-100"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
              <div className="my-1 h-px bg-border" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  addPage();
                  setOpenMenu(null);
                }}
                className={menuItemCls}
              >
                <span className="inline-flex items-center gap-2 font-medium">
                  <FilePlus2 className="h-3.5 w-3.5 text-muted-foreground" />
                  New diagram page
                </span>
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Center: Minimal command trigger */}
      <button
        type="button"
        onClick={() => setCommandOpen(true)}
        title="Command palette (Ctrl/Cmd+K)"
        className="hidden h-7 w-full max-w-xs items-center justify-between gap-2 rounded-md border border-border bg-surface px-2.5 text-xs text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground md:inline-flex"
      >
        <span className="inline-flex items-center gap-2 truncate">
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Search or run command…</span>
        </span>
        <kbd className="shrink-0 rounded border border-border bg-background px-1 py-px font-mono text-[10px]">
          ⌘K
        </kbd>
      </button>

      {/* Right: Focused primary controls + overflow menu */}
      <div className="flex shrink-0 items-center gap-1">
        {exportStatus ? (
          <span className="mr-1 rounded-md bg-accent px-2 py-0.5 text-[11px] font-medium text-foreground">
            {exportStatus}
          </span>
        ) : null}

        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          title="Command palette (Ctrl/Cmd+K)"
          aria-label="Search commands"
          className={`${ghostBtn} w-7 justify-center px-0 md:hidden`}
        >
          <Search className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => setCodeDrawerOpen(!codeDrawerOpen)}
          aria-pressed={codeDrawerOpen}
          title="Toggle live Code & Mermaid view"
          className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors ${
            codeDrawerOpen
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-foreground"
          }`}
        >
          <Code2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Code</span>
        </button>

        {/* Export dropdown */}
        <div className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={openMenu === "export"}
            onClick={() => setOpenMenu(openMenu === "export" ? null : "export")}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          {openMenu === "export" ? (
            <div
              role="menu"
              aria-label="Export options"
              className="absolute right-0 top-9 w-48 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => void handleExportImage("png")}
                className={menuItemCls}
              >
                <span>PNG Image (2×)</span>
                <span className="font-mono text-[10px] text-muted-foreground">.png</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => void handleExportImage("svg")}
                className={menuItemCls}
              >
                <span>Vector SVG</span>
                <span className="font-mono text-[10px] text-muted-foreground">.svg</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={handleExportMermaid}
                className={menuItemCls}
              >
                <span>Mermaid</span>
                <span className="font-mono text-[10px] text-muted-foreground">.mmd</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={handleExportJson}
                className={menuItemCls}
              >
                <span>Workspace JSON</span>
                <span className="font-mono text-[10px] text-muted-foreground">.json</span>
              </button>
            </div>
          ) : null}
        </div>

        {/* Overflow tools menu */}
        <div className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={openMenu === "more"}
            aria-label="More actions"
            title="More actions"
            onClick={() => setOpenMenu(openMenu === "more" ? null : "more")}
            className={`${ghostBtn} relative w-7 justify-center px-0 ${
              openMenu === "more" ? "bg-accent text-foreground" : ""
            }`}
          >
            <MoreHorizontal className="h-4 w-4" />
            {issueCount > 0 ? (
              <span
                aria-label={`${issueCount} diagnostic issues`}
                className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-amber-500"
              />
            ) : null}
          </button>

          {openMenu === "more" ? (
            <div
              role="menu"
              aria-label="More actions"
              className="absolute right-0 top-9 w-56 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg"
            >
              <button
                type="button"
                role="menuitem"
                disabled={pastCount === 0}
                onClick={() => {
                  undo();
                  setOpenMenu(null);
                }}
                className={menuItemCls}
              >
                <span className="inline-flex items-center gap-2">
                  <Undo2 className="h-3.5 w-3.5 text-muted-foreground" />
                  Undo
                </span>
                <kbd className="font-mono text-[10px] text-muted-foreground">⌘Z</kbd>
              </button>
              <button
                type="button"
                role="menuitem"
                disabled={futureCount === 0}
                onClick={() => {
                  redo();
                  setOpenMenu(null);
                }}
                className={menuItemCls}
              >
                <span className="inline-flex items-center gap-2">
                  <Redo2 className="h-3.5 w-3.5 text-muted-foreground" />
                  Redo
                </span>
                <kbd className="font-mono text-[10px] text-muted-foreground">⌘⇧Z</kbd>
              </button>

              <div className="my-1 h-px bg-border" />

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  applyAutoLayout("TB");
                  setOpenMenu(null);
                }}
                className={menuItemCls}
              >
                <span className="inline-flex items-center gap-2">
                  <Network className="h-3.5 w-3.5 text-muted-foreground" />
                  Auto-layout (Top → Bottom)
                </span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  applyAutoLayout("LR");
                  setOpenMenu(null);
                }}
                className={menuItemCls}
              >
                <span className="inline-flex items-center gap-2">
                  <LayoutGrid className="h-3.5 w-3.5 text-muted-foreground" />
                  Auto-layout (Left → Right)
                </span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  toggleSnapToGrid();
                  setOpenMenu(null);
                }}
                className={menuItemCls}
              >
                <span className="inline-flex items-center gap-2">
                  <Magnet className="h-3.5 w-3.5 text-muted-foreground" />
                  Snap to grid
                </span>
                {snapToGrid ? <Check className="h-3.5 w-3.5 text-foreground" /> : null}
              </button>

              <div className="my-1 h-px bg-border" />

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setSelection(null, null);
                  setRightOpen(true);
                  setOpenMenu(null);
                }}
                className={menuItemCls}
              >
                <span className="inline-flex items-center gap-2">
                  <AlertTriangle
                    className={`h-3.5 w-3.5 ${
                      issueCount > 0 ? "text-amber-500" : "text-muted-foreground"
                    }`}
                  />
                  Diagnostics
                </span>
                {issueCount > 0 ? (
                  <span className="rounded bg-amber-500/15 px-1.5 py-px font-mono text-[10px] font-semibold text-amber-500">
                    {issueCount}
                  </span>
                ) : (
                  <span className="text-[10px] text-muted-foreground">Clean</span>
                )}
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setImportOpen(true);
                  setOpenMenu(null);
                }}
                className={menuItemCls}
              >
                <span className="inline-flex items-center gap-2">
                  <Upload className="h-3.5 w-3.5 text-muted-foreground" />
                  Import JSON…
                </span>
              </button>
            </div>
          ) : null}
        </div>

        <ModeToggle variant="ghost" />

        <button
          type="button"
          onClick={() => setRightOpen(!rightOpen)}
          title={rightOpen ? "Hide inspector" : "Show inspector"}
          aria-label={rightOpen ? "Hide inspector" : "Show inspector"}
          aria-pressed={rightOpen}
          className={`${ghostBtn} w-7 justify-center px-0 ${
            rightOpen ? "text-foreground" : ""
          }`}
        >
          <PanelRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}
