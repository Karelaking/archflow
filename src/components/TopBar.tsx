"use client";

import {
  AlertTriangle,
  Code2,
  Download,
  Magnet,
  Network,
  PanelLeftOpen,
  PanelRightOpen,
  Plus,
  Redo2,
  Search,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useMemo, useState } from "react";
import { ModeToggle } from "@/components/mode-toggle";
import { generateCode } from "@/src/lib/codegen";
import { downloadTextFile, exportCanvasAsImage, serializeDocument } from "@/src/lib/export";
import { lintDiagram } from "@/src/lib/linter";
import { useDiagramStore } from "@/src/store/useDiagramStore";

interface TopBarProps {
  canvasContainerRef: React.RefObject<HTMLDivElement | null>;
}

export function TopBar({ canvasContainerRef }: TopBarProps) {
  const { resolvedTheme } = useTheme();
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

  const handleExportImage = async (format: "png" | "svg") => {
    const el = canvasContainerRef.current?.querySelector(".react-flow") as HTMLElement | null;
    if (!el) return;
    try {
      const bg =
        getComputedStyle(document.documentElement).getPropertyValue("--background").trim() ||
        (resolvedTheme === "dark" ? "#0c0e14" : "#f6f7fa");
      const safeName = activePage.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "archflow";
      await exportCanvasAsImage(el, format, safeName, bg);
      setExportStatus(`Exported ${format.toUpperCase()}`);
      window.setTimeout(() => setExportStatus(null), 1800);
    } catch {
      setExportStatus("Export failed");
      window.setTimeout(() => setExportStatus(null), 2000);
    }
  };

  const handleExportJson = () => {
    downloadTextFile(
      "archflow-workspace.json",
      serializeDocument(pages, activePageId),
      "application/json"
    );
  };

  const handleExportMermaid = () => {
    const safeName = activePage.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "diagram";
    downloadTextFile(
      `${safeName}.mmd`,
      generateCode("mermaid", activePage.nodes, activePage.edges),
      "text/plain"
    );
  };

  const iconBtn =
    "inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-foreground-secondary transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40 disabled:pointer-events-none";

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border bg-surface px-2.5">
      {/* Left: Brand + Page Tabs */}
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {!leftOpen ? (
          <button
            type="button"
            onClick={() => setLeftOpen(true)}
            title="Show palette"
            aria-label="Show palette"
            className={iconBtn}
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        ) : null}

        <div className="flex shrink-0 items-center gap-2 pr-1">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground shadow-sm">
            A
          </div>
          <span className="hidden text-sm font-semibold tracking-tight text-foreground sm:inline">
            ArchFlow
          </span>
        </div>

        <span className="h-5 w-px shrink-0 bg-border" aria-hidden="true" />

        <nav aria-label="Diagram pages" className="af-scroll flex min-w-0 items-center gap-1 overflow-x-auto">
          {pages.map((p) => {
            const active = p.id === activePageId;
            return (
              <div
                key={p.id}
                className={`group flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-xs transition-colors ${
                  active
                    ? "border-border bg-card font-medium text-foreground"
                    : "border-transparent text-foreground-secondary hover:bg-accent hover:text-foreground"
                }`}
              >
                {editingPageId === p.id ? (
                  <input
                    autoFocus
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onBlur={() => {
                      renamePage(p.id, draftName);
                      setEditingPageId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        renamePage(p.id, draftName);
                        setEditingPageId(null);
                      } else if (e.key === "Escape") {
                        setEditingPageId(null);
                      }
                    }}
                    className="w-28 rounded bg-background px-1 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setActivePage(p.id)}
                    onDoubleClick={() => {
                      setDraftName(p.name);
                      setEditingPageId(p.id);
                    }}
                    title="Double-click to rename page"
                    className="max-w-[140px] truncate"
                  >
                    {p.name}
                  </button>
                )}
                {pages.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => deletePage(p.id)}
                    aria-label={`Close ${p.name}`}
                    className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-destructive group-hover:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                ) : null}
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => addPage()}
            title="New diagram page"
            aria-label="New diagram page"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </nav>
      </div>

      {/* Right: Toolbar Actions */}
      <div className="flex shrink-0 items-center gap-0.5">
        {exportStatus ? (
          <span className="mr-2 rounded bg-primary-soft px-2 py-0.5 text-[11px] font-medium text-primary">
            {exportStatus}
          </span>
        ) : null}

        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          title="Command palette (Ctrl/Cmd+K)"
          className="mr-1 hidden h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs text-muted-foreground hover:text-foreground md:inline-flex"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Search…</span>
          <kbd className="rounded bg-surface-elevated px-1 font-mono text-[10px]">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={undo}
          disabled={pastCount === 0}
          title="Undo (Ctrl/Cmd+Z)"
          aria-label="Undo"
          className={iconBtn}
        >
          <Undo2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={redo}
          disabled={futureCount === 0}
          title="Redo (Ctrl/Cmd+Shift+Z)"
          aria-label="Redo"
          className={iconBtn}
        >
          <Redo2 className="h-3.5 w-3.5" />
        </button>

        <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />

        <button
          type="button"
          onClick={() => applyAutoLayout("TB")}
          title="Auto-layout (Top to Bottom)"
          className={iconBtn}
        >
          <Network className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Layout</span>
        </button>

        <button
          type="button"
          onClick={toggleSnapToGrid}
          title="Toggle snap to grid"
          aria-pressed={snapToGrid}
          className={`${iconBtn} ${
            snapToGrid ? "bg-primary-soft !text-primary" : ""
          }`}
        >
          <Magnet className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => {
            setSelection(null, null);
            setRightOpen(true);
          }}
          title="Open LLD diagnostics"
          className={`${iconBtn} ${issueCount > 0 ? "!text-amber-500" : ""}`}
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          {issueCount > 0 ? <span className="font-mono text-[11px]">{issueCount}</span> : null}
        </button>

        <button
          type="button"
          onClick={() => setCodeDrawerOpen(!codeDrawerOpen)}
          title="Toggle Code & Mermaid panel"
          aria-pressed={codeDrawerOpen}
          className={`${iconBtn} ${
            codeDrawerOpen ? "bg-primary-soft !text-primary" : ""
          }`}
        >
          <Code2 className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Code</span>
        </button>

        <button
          type="button"
          onClick={() => setImportOpen(true)}
          title="Import ArchFlow JSON"
          aria-label="Import JSON"
          className={iconBtn}
        >
          <Upload className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          popoverTarget="af-export-menu"
          title="Export diagram"
          className={iconBtn}
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Export</span>
        </button>

        <ul
          id="af-export-menu"
          popover="auto"
          className="af-popover rounded-lg border border-border bg-card p-1 text-xs shadow-xl"
        >
          <li>
            <button
              type="button"
              popoverTarget="af-export-menu"
              popoverTargetAction="hide"
              onClick={() => void handleExportImage("png")}
              className="flex w-full items-center justify-between gap-6 rounded px-2.5 py-1.5 text-left text-foreground hover:bg-accent"
            >
              <span>PNG Image (2×)</span>
              <span className="font-mono text-[10px] text-muted-foreground">.png</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              popoverTarget="af-export-menu"
              popoverTargetAction="hide"
              onClick={() => void handleExportImage("svg")}
              className="flex w-full items-center justify-between gap-6 rounded px-2.5 py-1.5 text-left text-foreground hover:bg-accent"
            >
              <span>Vector SVG</span>
              <span className="font-mono text-[10px] text-muted-foreground">.svg</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              popoverTarget="af-export-menu"
              popoverTargetAction="hide"
              onClick={handleExportMermaid}
              className="flex w-full items-center justify-between gap-6 rounded px-2.5 py-1.5 text-left text-foreground hover:bg-accent"
            >
              <span>Mermaid Diagram</span>
              <span className="font-mono text-[10px] text-muted-foreground">.mmd</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              popoverTarget="af-export-menu"
              popoverTargetAction="hide"
              onClick={handleExportJson}
              className="flex w-full items-center justify-between gap-6 rounded px-2.5 py-1.5 text-left text-foreground hover:bg-accent"
            >
              <span>Workspace JSON</span>
              <span className="font-mono text-[10px] text-muted-foreground">.json</span>
            </button>
          </li>
        </ul>

        <ModeToggle variant="ghost" />

        {!rightOpen ? (
          <button
            type="button"
            onClick={() => setRightOpen(true)}
            title="Show inspector"
            aria-label="Show inspector"
            className={iconBtn}
          >
            <PanelRightOpen className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </header>
  );
}
