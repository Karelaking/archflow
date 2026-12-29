"use client";

import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckTickCircleIcon,
  ChevronDownIcon,
  CodeIcon,
  DownloadBarDownIcon,
  FilterHorizontalIcon,
  FolderIcon,
  HomeIcon,
  LaptopIcon,
  LayerThreeIcon,
  LayoutGridStackDownIcon,
  LayoutGridStackLeftIcon,
  MapIcon,
  MoonIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  SidebarMenuIcon,
  SunIcon,
  ThreeDotsMenuHorizontalIcon,
  UploadBarUpIcon,
} from "@pikaicons/core-free";
import { useTheme } from "next-themes";
import { useMemo, useRef, useState } from "react";
import { AppIcon } from "@/components/icon";
import { ModeToggle } from "@/components/mode-toggle";
import { applyThemeWithTransition } from "@/components/theme-transition";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { generateCode } from "@/src/lib/codegen";
import { downloadTextFile, exportCanvasAsImage, serializeDocument } from "@/src/lib/export";
import { lintDiagram } from "@/src/lib/linter";
import { useDiagramStore } from "@/src/store/useDiagramStore";

interface TopBarProps {
  canvasContainerRef: React.RefObject<HTMLDivElement | null>;
}

export function TopBar({ canvasContainerRef }: TopBarProps) {
  const { theme, setTheme } = useTheme();
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null);

  const vaults = useDiagramStore((s) => s.vaults);
  const activeVaultId = useDiagramStore((s) => s.activeVaultId);
  const pages = useDiagramStore((s) => s.pages);
  const activePageId = useDiagramStore((s) => s.activePageId);

  const vaultExplorerOpen = useDiagramStore((s) => s.vaultExplorerOpen);
  const setVaultExplorerOpen = useDiagramStore((s) => s.setVaultExplorerOpen);
  const activeView = useDiagramStore((s) => s.activeView);
  const setActiveView = useDiagramStore((s) => s.setActiveView);
  const setVaultModalOpen = useDiagramStore((s) => s.setVaultModalOpen);
  const switchVault = useDiagramStore((s) => s.switchVault);
  const createFile = useDiagramStore((s) => s.createFile);
  const createFolder = useDiagramStore((s) => s.createFolder);
  const renamePage = useDiagramStore((s) => s.renamePage);

  const applyAutoLayout = useDiagramStore((s) => s.applyAutoLayout);
  const pastCount = useDiagramStore((s) => s.past.length);
  const futureCount = useDiagramStore((s) => s.future.length);
  const undo = useDiagramStore((s) => s.undo);
  const redo = useDiagramStore((s) => s.redo);
  const snapToGrid = useDiagramStore((s) => s.snapToGrid);
  const toggleSnapToGrid = useDiagramStore((s) => s.toggleSnapToGrid);
  const showMinimap = useDiagramStore((s) => s.showMinimap);
  const toggleMinimap = useDiagramStore((s) => s.toggleMinimap);
  const leftOpen = useDiagramStore((s) => s.leftOpen);
  const setLeftOpen = useDiagramStore((s) => s.setLeftOpen);
  const rightOpen = useDiagramStore((s) => s.rightOpen);
  const setRightOpen = useDiagramStore((s) => s.setRightOpen);
  const codeDrawerOpen = useDiagramStore((s) => s.codeDrawerOpen);
  const setCodeDrawerOpen = useDiagramStore((s) => s.setCodeDrawerOpen);
  const setCommandOpen = useDiagramStore((s) => s.setCommandOpen);
  const setImportOpen = useDiagramStore((s) => s.setImportOpen);
  const setSelection = useDiagramStore((s) => s.setSelection);

  const activeVault = vaults.find((v) => v.id === activeVaultId) ?? vaults[0];
  const activePage = pages.find((p) => p.id === activePageId) ?? null;

  const issueCount = useMemo(
    () =>
      activePage
        ? lintDiagram(activePage.nodes, activePage.edges).filter(
            (d) => d.severity === "error" || d.severity === "warning"
          ).length
        : 0,
    [activePage]
  );

  const handleExportImage = async (format: "png" | "svg") => {
    if (!activePage) return;
    const el = canvasContainerRef.current?.querySelector(".react-flow") as HTMLElement | null;
    if (!el) return;
    try {
      const bg =
        getComputedStyle(document.documentElement).getPropertyValue("--canvas").trim() ||
        getComputedStyle(document.documentElement).getPropertyValue("--background").trim();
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
    if (!activePage) return;
    const safeName = activePage.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "diagram";
    downloadTextFile(
      `${safeName}.mmd`,
      generateCode("mermaid", activePage.nodes, activePage.edges),
      "text/plain"
    );
  };

  const commitTitle = () => {
    if (activePage) renamePage(activePage.id, draftName);
    setEditingTitle(false);
  };

  const setThemeSmooth = (next: "light" | "dark" | "system") => {
    applyThemeWithTransition(next, setTheme, menuTriggerRef.current);
  };

  return (
    <header className="relative flex h-11 shrink-0 select-none items-center justify-between gap-2 border-b border-border bg-background/95 px-2.5 backdrop-blur-xs sm:px-3">
      {/* Left: Sidebar toggle + vault switcher + inline rename title */}
      <div className="relative z-10 flex min-w-0 items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setVaultExplorerOpen(!vaultExplorerOpen)}
          aria-label="Toggle vault explorer"
          aria-pressed={vaultExplorerOpen}
          title="Vault explorer"
          className="rounded-lg text-muted-foreground hover:text-foreground aria-pressed:bg-accent aria-pressed:text-foreground"
        >
          <AppIcon icon={SidebarMenuIcon} size={15} strokeWidth={1.65} />
        </Button>

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setActiveView(activeView === "home" ? "canvas" : "home")}
          aria-label="Toggle Home view"
          aria-pressed={activeView === "home"}
          title="Home (files & folders)"
          className="rounded-lg text-muted-foreground hover:text-foreground aria-pressed:bg-accent aria-pressed:text-foreground"
        >
          <AppIcon icon={HomeIcon} size={15} strokeWidth={1.65} />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label="Switch vault"
                title={
                  activeVault?.path
                    ? `${activeVault.path} — Switch or create vault`
                    : "Switch or create vault"
                }
                className="flex h-7 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              />
            }
          >
            <AppIcon icon={FolderIcon} size={14} strokeWidth={1.65} />
            <span className="max-w-24 truncate sm:max-w-36 md:max-w-44">
              {activeVault?.name ?? "Vault"}
            </span>
            <AppIcon
              icon={ChevronDownIcon}
              size={12}
              strokeWidth={1.75}
              className="text-muted-foreground/70"
            />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="start" className="min-w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Switch vault</DropdownMenuLabel>
              {vaults.map((v) => {
                const isActive = v.id === activeVault?.id;
                return (
                  <DropdownMenuItem
                    key={v.id}
                    onClick={() => void switchVault(v.id)}
                  >
                    <AppIcon
                      icon={FolderIcon}
                      size={14}
                      strokeWidth={1.65}
                      className="text-muted-foreground"
                    />
                    <span className="flex-1 truncate font-medium">{v.name}</span>
                    {isActive ? (
                      <AppIcon
                        icon={CheckTickCircleIcon}
                        size={14}
                        strokeWidth={1.75}
                        className="text-brand-purple"
                      />
                    ) : null}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => setVaultModalOpen("create")}>
                <AppIcon
                  icon={PlusIcon}
                  size={14}
                  strokeWidth={1.65}
                  className="text-muted-foreground"
                />
                Create new vault
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setVaultModalOpen("open")}>
                <AppIcon
                  icon={FolderIcon}
                  size={14}
                  strokeWidth={1.65}
                  className="text-muted-foreground"
                />
                Open existing folder…
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        {activePage && activeView === "canvas" ? (
          <>
            <span
              className="mx-0.5 hidden h-3.5 w-px shrink-0 bg-border md:block"
              aria-hidden="true"
            />
            {editingTitle ? (
              <input
                autoFocus
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onBlur={commitTitle}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitTitle();
                  else if (e.key === "Escape") setEditingTitle(false);
                }}
                aria-label="Rename diagram file"
                className="h-7 w-32 min-w-0 rounded-lg border border-brand-purple bg-background px-2 text-xs font-medium leading-none text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple/30 sm:w-44"
              />
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDraftName(activePage.name);
                  setEditingTitle(true);
                }}
                title="Click to rename file"
                className="hidden h-7 max-w-36 min-w-0 items-center rounded-lg px-2 text-xs font-medium text-foreground transition-colors hover:bg-accent md:inline-flex lg:max-w-48"
              >
                <span className="truncate">{activePage.name}</span>
              </button>
            )}
          </>
        ) : null}
      </div>

      {/* Center: Calm matte search bar (always single-row, never wraps) */}
      <div className="pointer-events-none absolute inset-x-0 flex items-center justify-center">
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          aria-label="Search vaults, files, and commands (Ctrl/Cmd+K)"
          title="Search (⌘K)"
          className="pointer-events-auto inline-flex h-7 w-40 items-center gap-2 rounded-lg border border-border/80 bg-surface px-2.5 text-xs text-muted-foreground shadow-xs transition-colors hover:border-border hover:bg-accent/70 hover:text-foreground sm:w-52 md:w-64 lg:w-72"
        >
          <AppIcon
            icon={SearchIcon}
            size={13}
            strokeWidth={1.7}
            className="text-muted-foreground"
          />
          <span className="flex-1 truncate text-left">Search…</span>
          <kbd className="hidden h-4.5 items-center rounded border border-border/80 bg-card px-1.5 font-mono text-[11px] leading-none tabular-nums text-muted-foreground/85 sm:inline-flex">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right: Minimalist monochrome Pikaicons toolbar + grouped overflow menu */}
      <div className="relative z-10 flex shrink-0 items-center gap-0.5">
        {exportStatus ? (
          <span
            role="status"
            className="mr-1 hidden rounded-md bg-brand-purple-soft px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-brand-purple md:inline-flex"
          >
            {exportStatus}
          </span>
        ) : null}

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={undo}
          disabled={pastCount === 0}
          aria-label="Undo"
          title="Undo (⌘Z)"
          className="hidden rounded-lg text-muted-foreground hover:text-foreground lg:inline-flex"
        >
          <AppIcon icon={ArrowLeftIcon} size={15} strokeWidth={1.65} />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={redo}
          disabled={futureCount === 0}
          aria-label="Redo"
          title="Redo (⌘⇧Z)"
          className="hidden rounded-lg text-muted-foreground hover:text-foreground lg:inline-flex"
        >
          <AppIcon icon={ArrowRightIcon} size={15} strokeWidth={1.65} />
        </Button>

        <span
          className="mx-1 hidden h-3.5 w-px bg-border lg:block"
          aria-hidden="true"
        />

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setLeftOpen(!leftOpen)}
          aria-pressed={leftOpen}
          aria-label="Toggle elements palette"
          title="Elements & templates"
          className="rounded-lg text-muted-foreground hover:text-foreground aria-pressed:bg-accent aria-pressed:text-foreground"
        >
          <AppIcon icon={LayerThreeIcon} size={15} strokeWidth={1.65} />
        </Button>

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => {
            setSelection(null, null);
            setRightOpen(!rightOpen);
          }}
          aria-pressed={rightOpen}
          aria-label="Toggle inspector and diagnostics"
          title={issueCount > 0 ? `Inspector (${issueCount} diagnostics)` : "Inspector"}
          className="relative rounded-lg text-muted-foreground hover:text-foreground aria-pressed:bg-accent aria-pressed:text-foreground"
        >
          <AppIcon icon={FilterHorizontalIcon} size={15} strokeWidth={1.65} />
          {issueCount > 0 ? (
            <span
              aria-hidden="true"
              className="absolute top-1 right-1 size-1.5 rounded-full bg-warning ring-2 ring-background"
            />
          ) : null}
        </Button>

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setCodeDrawerOpen(!codeDrawerOpen)}
          aria-pressed={codeDrawerOpen}
          aria-label="Toggle code panel"
          title="Code & Mermaid"
          disabled={!activePage}
          className="rounded-lg text-muted-foreground hover:text-foreground aria-pressed:bg-accent aria-pressed:text-foreground"
        >
          <AppIcon icon={CodeIcon} size={15} strokeWidth={1.65} />
        </Button>

        <ModeToggle
          variant="ghost"
          size="icon-sm"
          iconSize={15}
          strokeWidth={1.65}
          className="rounded-lg text-muted-foreground hover:text-foreground"
        />

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                ref={menuTriggerRef}
                variant="ghost"
                size="icon-sm"
                aria-label="More workspace options"
                title="More options"
                className="rounded-lg text-muted-foreground hover:text-foreground"
              />
            }
          >
            <AppIcon icon={ThreeDotsMenuHorizontalIcon} size={15} strokeWidth={1.75} />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="min-w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Workspace panels</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => setVaultExplorerOpen(!vaultExplorerOpen)}>
                <AppIcon icon={SidebarMenuIcon} size={14} className="text-muted-foreground" />
                <span className="flex-1">Vault explorer</span>
                {vaultExplorerOpen ? (
                  <AppIcon icon={CheckTickCircleIcon} size={14} className="text-brand-purple" />
                ) : null}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLeftOpen(!leftOpen)}>
                <AppIcon icon={LayerThreeIcon} size={14} className="text-muted-foreground" />
                <span className="flex-1">Elements &amp; templates</span>
                {leftOpen ? (
                  <AppIcon icon={CheckTickCircleIcon} size={14} className="text-brand-purple" />
                ) : null}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setSelection(null, null);
                  setRightOpen(!rightOpen);
                }}
              >
                <AppIcon icon={FilterHorizontalIcon} size={14} className="text-muted-foreground" />
                <span className="flex-1">Inspector &amp; diagnostics</span>
                {issueCount > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-warning/15 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-warning">
                    <AppIcon icon={AlertTriangleIcon} size={11} />
                    {issueCount}
                  </span>
                ) : rightOpen ? (
                  <AppIcon icon={CheckTickCircleIcon} size={14} className="text-brand-purple" />
                ) : null}
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuLabel>Vault</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => createFile(undefined, null)}>
                <AppIcon icon={PlusIcon} size={14} className="text-muted-foreground" />
                New file in root
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  createFolder("New Folder", null);
                  setVaultExplorerOpen(true);
                }}
              >
                <AppIcon icon={FolderIcon} size={14} className="text-muted-foreground" />
                New folder
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setVaultModalOpen("create")}>
                <AppIcon icon={LayerThreeIcon} size={14} className="text-muted-foreground" />
                Create new vault…
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setVaultModalOpen("open")}>
                <AppIcon icon={FolderIcon} size={14} className="text-muted-foreground" />
                Open existing folder…
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuLabel>Canvas</DropdownMenuLabel>
              <DropdownMenuItem
                disabled={!activePage}
                onClick={() => applyAutoLayout("TB")}
              >
                <AppIcon icon={LayoutGridStackDownIcon} size={14} className="text-muted-foreground" />
                Auto-layout (top → bottom)
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!activePage}
                onClick={() => applyAutoLayout("LR")}
              >
                <AppIcon icon={LayoutGridStackLeftIcon} size={14} className="text-muted-foreground" />
                Auto-layout (left → right)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={toggleSnapToGrid}>
                <AppIcon icon={PinIcon} size={14} className="text-muted-foreground" />
                <span className="flex-1">Snap to grid</span>
                {snapToGrid ? (
                  <AppIcon icon={CheckTickCircleIcon} size={14} className="text-brand-purple" />
                ) : null}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={toggleMinimap}>
                <AppIcon icon={MapIcon} size={14} className="text-muted-foreground" />
                <span className="flex-1">Show minimap</span>
                {showMinimap ? (
                  <AppIcon icon={CheckTickCircleIcon} size={14} className="text-brand-purple" />
                ) : null}
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuLabel>Appearance</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => setThemeSmooth("light")}>
                <AppIcon icon={SunIcon} size={14} className="text-muted-foreground" />
                <span className="flex-1">Light</span>
                {theme === "light" ? (
                  <AppIcon icon={CheckTickCircleIcon} size={14} className="text-brand-purple" />
                ) : null}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setThemeSmooth("dark")}>
                <AppIcon icon={MoonIcon} size={14} className="text-muted-foreground" />
                <span className="flex-1">Dark</span>
                {theme === "dark" ? (
                  <AppIcon icon={CheckTickCircleIcon} size={14} className="text-brand-purple" />
                ) : null}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setThemeSmooth("system")}>
                <AppIcon icon={LaptopIcon} size={14} className="text-muted-foreground" />
                <span className="flex-1">System</span>
                {theme === "system" ? (
                  <AppIcon icon={CheckTickCircleIcon} size={14} className="text-brand-purple" />
                ) : null}
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuLabel>Import &amp; export</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => setImportOpen(true)}>
                <AppIcon icon={UploadBarUpIcon} size={14} className="text-muted-foreground" />
                Import workspace JSON
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!activePage}
                onClick={() => void handleExportImage("png")}
              >
                <AppIcon icon={DownloadBarDownIcon} size={14} className="text-muted-foreground" />
                <span className="flex-1">Export PNG (2×)</span>
                <DropdownMenuShortcut>.png</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!activePage}
                onClick={() => void handleExportImage("svg")}
              >
                <AppIcon icon={DownloadBarDownIcon} size={14} className="text-muted-foreground" />
                <span className="flex-1">Export SVG</span>
                <DropdownMenuShortcut>.svg</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!activePage}
                onClick={handleExportMermaid}
              >
                <AppIcon icon={DownloadBarDownIcon} size={14} className="text-muted-foreground" />
                <span className="flex-1">Export Mermaid</span>
                <DropdownMenuShortcut>.mmd</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportJson}>
                <AppIcon icon={DownloadBarDownIcon} size={14} className="text-muted-foreground" />
                <span className="flex-1">Export workspace JSON</span>
                <DropdownMenuShortcut>.json</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
