"use client";

import {
  ChevronDownIcon,
  ClockIcon,
  DeleteDustbin01Icon,
  File02Icon,
  FilterFunnelIcon,
  FilterHorizontalIcon,
  FolderIcon,
  LayerThreeIcon,
  PencilEditIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  SidebarMenuIcon,
  ThreeDotsMenuHorizontalIcon,
} from "@pikaicons/core-free";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { AppIcon } from "@/components/icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDiagramStore } from "@/src/store/useDiagramStore";
import type { VaultFile, VaultFolder } from "@/src/types/vault";

function formatRelativeTime(raw: string, nowMs: number): string {
  const num = Number(raw);
  const ms = Number.isFinite(num) && num > 1_000_000_000 ? num : Date.parse(raw);
  if (!Number.isFinite(ms)) return "—";
  const diffSec = Math.max(0, Math.floor((nowMs - ms) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return new Date(ms).toLocaleDateString();
}

function toTimestamp(raw: string): number {
  const num = Number(raw);
  if (Number.isFinite(num) && num > 1_000_000_000) return num;
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

function Highlight({ text, query }: { text: string; query: string }): ReactNode {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-brand-purple/20 px-0.5 text-foreground ring-1 ring-brand-purple/25 dark:bg-brand-purple/30 dark:ring-brand-purple/40">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

type HomeRow =
  | {
      kind: "folder";
      id: string;
      name: string;
      location: string;
      count: number;
      updatedAt: string;
      folder: VaultFolder;
    }
  | {
      kind: "file";
      id: string;
      name: string;
      location: string;
      count: number;
      updatedAt: string;
      file: VaultFile;
    };

export function HomeView() {
  const folders = useDiagramStore((s) => s.folders);
  const files = useDiagramStore((s) => s.files);
  const activePageId = useDiagramStore((s) => s.activePageId);
  const vaultExplorerOpen = useDiagramStore((s) => s.vaultExplorerOpen);
  const setVaultExplorerOpen = useDiagramStore((s) => s.setVaultExplorerOpen);

  const createFile = useDiagramStore((s) => s.createFile);
  const createFolder = useDiagramStore((s) => s.createFolder);
  const renameFolder = useDiagramStore((s) => s.renameFolder);
  const deleteFolder = useDiagramStore((s) => s.deleteFolder);
  const renamePage = useDiagramStore((s) => s.renamePage);
  const deletePage = useDiagramStore((s) => s.deletePage);
  const moveFileToFolder = useDiagramStore((s) => s.moveFileToFolder);
  const setActivePage = useDiagramStore((s) => s.setActivePage);
  const refreshActiveVault = useDiagramStore((s) => s.refreshActiveVault);

  const [scope, setScope] = useState<"recents" | "root" | string>("recents");
  const [query, setQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [sortDesc, setSortDesc] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [editing, setEditing] = useState<{
    kind: "folder" | "file";
    id: string;
    draft: string;
  } | null>(null);

  const folderPathById = useMemo(
    () => new Map(folders.map((f) => [f.id, f.path])),
    [folders]
  );

  const rootFolders = useMemo(
    () =>
      folders
        .filter((f) => f.parentId === null)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [folders]
  );

  const recentFiles = useMemo(
    () =>
      [...files]
        .sort((a, b) => toTimestamp(b.updatedAt) - toTimestamp(a.updatedAt))
        .slice(0, 4),
    [files]
  );

  const rows = useMemo<HomeRow[]>(() => {
    const q = query.trim().toLowerCase();
    const out: HomeRow[] = [];

    const folderItemCounts = new Map<string, number>();
    for (const f of folders) {
      if (f.parentId) {
        folderItemCounts.set(f.parentId, (folderItemCounts.get(f.parentId) ?? 0) + 1);
      }
    }
    for (const file of files) {
      if (file.folderId) {
        folderItemCounts.set(file.folderId, (folderItemCounts.get(file.folderId) ?? 0) + 1);
      }
    }

    if (scope !== "recents") {
      for (const folder of folders) {
        const inScope =
          scope === "root" ? folder.parentId === null : folder.parentId === scope;
        if (!inScope) continue;
        if (q && !folder.name.toLowerCase().includes(q) && !folder.path.toLowerCase().includes(q)) {
          continue;
        }
        out.push({
          kind: "folder",
          id: folder.id,
          name: folder.name,
          location: folder.parentId
            ? (folderPathById.get(folder.parentId) ?? "Vault root")
            : "Vault root",
          count: folderItemCounts.get(folder.id) ?? 0,
          updatedAt: folder.createdAt,
          folder,
        });
      }
    }

    for (const file of files) {
      const inScope =
        scope === "recents"
          ? true
          : scope === "root"
            ? file.folderId === null
            : file.folderId === scope;
      if (!inScope) continue;
      const loc = file.folderId
        ? (folderPathById.get(file.folderId) ?? "Vault root")
        : "Vault root";
      if (q && !file.name.toLowerCase().includes(q) && !loc.toLowerCase().includes(q)) {
        continue;
      }
      out.push({
        kind: "file",
        id: file.id,
        name: file.name,
        location: loc,
        count: file.nodes.length,
        updatedAt: file.updatedAt,
        file,
      });
    }

    return out.sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "folder" ? -1 : 1;
      const diff = toTimestamp(b.updatedAt) - toTimestamp(a.updatedAt);
      return sortDesc ? diff : -diff;
    });
  }, [files, folderPathById, folders, query, scope, sortDesc]);

  const activeScopeFolderId =
    scope === "recents" || scope === "root" ? null : scope;

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshActiveVault();
      setNowMs(Date.now());
    } finally {
      setRefreshing(false);
    }
  };

  const handleCreateFile = () => {
    createFile(undefined, activeScopeFolderId);
  };

  const handleCreateFolder = () => {
    const created = createFolder("New Folder", activeScopeFolderId);
    if (created) {
      if (scope === "recents") setScope("root");
      setEditing({ kind: "folder", id: created.id, draft: created.name });
    }
  };

  const commitEdit = () => {
    if (!editing) return;
    if (editing.kind === "folder") renameFolder(editing.id, editing.draft);
    else renamePage(editing.id, editing.draft);
    setEditing(null);
  };

  return (
    <main
      aria-label="Vault home"
      className="af-scroll flex-1 overflow-y-auto bg-background"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-7 px-8 py-8 sm:px-12 sm:py-10">
        {/* Top Home header row */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {!vaultExplorerOpen ? (
              <button
                type="button"
                onClick={() => setVaultExplorerOpen(true)}
                aria-label="Open sidebar"
                title="Open sidebar"
                className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <AppIcon icon={SidebarMenuIcon} size={16} strokeWidth={1.65} />
              </button>
            ) : null}
            <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
              Home
            </h1>
          </div>

          <button
            type="button"
            onClick={handleCreateFile}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-brand-purple px-3.5 text-sm font-medium text-brand-purple-foreground transition-opacity hover:opacity-90"
          >
            <AppIcon icon={PlusIcon} size={15} strokeWidth={2} />
            New file
          </button>
        </div>

        {/* Recently visited 4-card strip */}
        {recentFiles.length > 0 ? (
          <section aria-labelledby="recent-heading" className="flex flex-col gap-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <AppIcon icon={ClockIcon} size={14} strokeWidth={1.65} />
              <h2 id="recent-heading">Recently visited</h2>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {recentFiles.map((file) => {
                const loc = file.folderId
                  ? (folderPathById.get(file.folderId) ?? "Vault root")
                  : "Vault root";
                const isActive = file.id === activePageId;
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setActivePage(file.id)}
                    className={`group flex min-h-28 flex-col justify-between gap-4 rounded-xl border bg-card p-4 text-left transition-colors hover:border-brand-purple/50 hover:bg-surface ${
                      isActive ? "border-brand-purple/45" : "border-border"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <AppIcon
                        icon={LayerThreeIcon}
                        size={17}
                        strokeWidth={1.65}
                        className="text-brand-purple"
                      />
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-md bg-brand-purple-soft px-1.5 py-0.5 text-[11px] font-medium text-brand-purple">
                          Canvas
                        </span>
                        <span className="text-[11px] tabular-nums text-muted-foreground">
                          {formatRelativeTime(file.updatedAt, nowMs)}
                        </span>
                      </div>
                    </div>
                    <div className="flex min-w-0 flex-col gap-1">
                      <span
                        className={`truncate text-sm font-medium ${
                          isActive
                            ? "text-brand-purple"
                            : "text-foreground group-hover:text-brand-purple"
                        }`}
                      >
                        {file.name}
                      </span>
                      <span className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                        <AppIcon icon={FolderIcon} size={13} strokeWidth={1.6} />
                        <span className="truncate">{loc}</span>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* Filter bar + hairline data table */}
        <section aria-label="Vault files and folders" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="af-scroll-hidden tab-fade-mask flex min-w-0 items-center gap-1 overflow-x-auto px-0.5">
              <button
                type="button"
                onClick={() => setScope("recents")}
                className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors ${
                  scope === "recents"
                    ? "bg-surface text-foreground"
                    : "text-muted-foreground hover:bg-surface/60 hover:text-foreground"
                }`}
              >
                <AppIcon icon={ClockIcon} size={14} strokeWidth={1.65} />
                Recents
              </button>
              <button
                type="button"
                onClick={() => setScope("root")}
                className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors ${
                  scope === "root"
                    ? "bg-surface text-foreground"
                    : "text-muted-foreground hover:bg-surface/60 hover:text-foreground"
                }`}
              >
                <AppIcon icon={FolderIcon} size={14} strokeWidth={1.65} />
                Vault root
              </button>
              {rootFolders.map((folder) => (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => setScope(folder.id)}
                  className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors ${
                    scope === folder.id
                      ? "bg-surface text-foreground"
                      : "text-muted-foreground hover:bg-surface/60 hover:text-foreground"
                  }`}
                >
                  <AppIcon icon={FolderIcon} size={14} strokeWidth={1.65} />
                  <span className="max-w-36 truncate">{folder.name}</span>
                </button>
              ))}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {showSearch ? (
                <div className="relative w-44 sm:w-52">
                  <AppIcon
                    icon={SearchIcon}
                    size={13}
                    className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    id="home-filter-input"
                    autoFocus
                    type="search"
                    name="home-filter"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onBlur={() => {
                      if (!query.trim()) setShowSearch(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setQuery("");
                        setShowSearch(false);
                      }
                    }}
                    placeholder="Filter files and folders"
                    aria-label="Filter files and folders"
                    className="h-7 w-full rounded-lg border border-input bg-surface pr-2 pl-7 text-xs text-foreground placeholder:text-muted-foreground"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSearch(true)}
                  aria-label="Filter files and folders"
                  aria-expanded={showSearch}
                  title="Filter"
                  className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-brand-purple/30"
                >
                  <AppIcon icon={SearchIcon} size={15} strokeWidth={1.65} />
                </button>
              )}

              <button
                type="button"
                onClick={() => setSortDesc((s) => !s)}
                aria-label={sortDesc ? "Sort oldest first" : "Sort newest first"}
                aria-pressed={!sortDesc}
                title={sortDesc ? "Newest first" : "Oldest first"}
                className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-brand-purple/30"
              >
                <AppIcon icon={FilterFunnelIcon} size={15} strokeWidth={1.65} />
              </button>

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      aria-label="View options"
                      title="View options"
                      className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-brand-purple/30 data-popup-open:bg-accent data-popup-open:text-foreground"
                    />
                  }
                >
                  <AppIcon icon={FilterHorizontalIcon} size={15} strokeWidth={1.65} />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-44">
                  <DropdownMenuGroup>
                    <DropdownMenuItem onClick={handleCreateFile}>
                      <AppIcon icon={PlusIcon} size={14} className="text-muted-foreground" />
                      New file
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleCreateFolder}>
                      <AppIcon icon={FolderIcon} size={14} className="text-muted-foreground" />
                      New folder
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => void handleRefresh()}
                      disabled={refreshing}
                    >
                      <AppIcon icon={RefreshIcon} size={14} className="text-muted-foreground" />
                      Refresh from disk
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {rows.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2.5 rounded-xl border border-border bg-card px-6 py-16 text-center">
              <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground">
                <AppIcon icon={FolderIcon} size={18} />
              </div>
              <p className="text-sm font-medium text-foreground">
                {query.trim() ? "No matching files or folders" : "Nothing here yet"}
              </p>
              <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
                {query.trim()
                  ? "Try a different filter or switch back to Recents."
                  : "Create a diagram file or folder, or refresh to rescan existing files on disk."}
              </p>
              {!query.trim() ? (
                <div className="mt-1 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCreateFile}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-purple px-3 text-xs font-medium text-brand-purple-foreground transition-opacity hover:opacity-90"
                  >
                    <AppIcon icon={PlusIcon} size={13} />
                    New file
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleRefresh()}
                    disabled={refreshing}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-50"
                  >
                    <AppIcon icon={RefreshIcon} size={13} className={refreshing ? "animate-spin" : ""} />
                    {refreshing ? "Refreshing…" : "Refresh"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full table-fixed border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs font-normal text-muted-foreground">
                    <th className="w-[42%] py-2.5 pr-3 pl-2 font-normal">
                      <span className="inline-flex items-center gap-1.5">
                        <AppIcon icon={File02Icon} size={13} strokeWidth={1.6} />
                        Page name
                      </span>
                    </th>
                    <th className="hidden w-[14%] px-3 py-2.5 font-normal sm:table-cell" />
                    <th className="hidden w-[22%] px-3 py-2.5 font-normal md:table-cell">
                      <span className="inline-flex items-center gap-1.5">
                        <AppIcon icon={FolderIcon} size={13} strokeWidth={1.6} />
                        Location
                      </span>
                    </th>
                    <th className="w-[22%] px-3 py-2.5 font-normal sm:w-[16%]">
                      <button
                        type="button"
                        onClick={() => setSortDesc((s) => !s)}
                        aria-label={sortDesc ? "Sort oldest first" : "Sort newest first"}
                        aria-pressed={!sortDesc}
                        title={sortDesc ? "Newest first" : "Oldest first"}
                        className="inline-flex items-center gap-1.5 rounded-sm hover:text-foreground focus-visible:ring-2 focus-visible:ring-brand-purple/30"
                      >
                        <AppIcon icon={ClockIcon} size={13} strokeWidth={1.6} />
                        <span>Last edited</span>
                        <AppIcon
                          icon={ChevronDownIcon}
                          size={12}
                          className={sortDesc ? "" : "rotate-180"}
                        />
                      </button>
                    </th>
                    <th className="w-10 py-2.5 pr-2" aria-label="Actions" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((row) => {
                    const isEditing =
                      editing?.kind === row.kind && editing.id === row.id;
                    return (
                      <tr
                        key={`${row.kind}-${row.id}`}
                        className="content-auto-row group transition-colors hover:bg-surface/60"
                      >
                        <td className="py-3 pr-3 pl-2">
                          {isEditing ? (
                            <input
                              autoFocus
                              type="text"
                              value={editing.draft}
                              onChange={(e) =>
                                setEditing({ ...editing, draft: e.target.value })
                              }
                              onBlur={commitEdit}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") commitEdit();
                                else if (e.key === "Escape") setEditing(null);
                              }}
                              aria-label={`Rename ${row.kind}`}
                              className="h-7 w-full rounded-md border border-brand-purple bg-background px-2 text-sm text-foreground outline-none ring-2 ring-brand-purple/20"
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                row.kind === "folder"
                                  ? setScope(row.id)
                                  : setActivePage(row.id)
                              }
                              className="flex w-full min-w-0 items-center gap-2.5 text-left text-sm font-medium text-foreground"
                            >
                              <AppIcon
                                icon={
                                  row.kind === "folder"
                                    ? FolderIcon
                                    : LayerThreeIcon
                                }
                                size={16}
                                strokeWidth={1.65}
                                className="text-brand-purple"
                              />
                              <span className="line-clamp-2 break-words">
                                <Highlight text={row.name} query={query} />
                              </span>
                            </button>
                          )}
                        </td>
                        <td className="hidden px-3 py-3 sm:table-cell">
                          <span
                            className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-medium ${
                              row.kind === "folder"
                                ? "bg-surface text-muted-foreground"
                                : "bg-brand-purple-soft text-brand-purple"
                            }`}
                          >
                            {row.kind === "folder" ? "Folder" : "Canvas"}
                          </span>
                        </td>
                        <td className="hidden truncate px-3 py-3 text-xs text-muted-foreground md:table-cell">
                          <span className="inline-flex max-w-full items-center gap-1.5 truncate">
                            <AppIcon icon={FolderIcon} size={13} strokeWidth={1.6} />
                            <span className="truncate">{row.location}</span>
                          </span>
                        </td>
                        <td className="truncate px-3 py-3 text-xs tabular-nums text-muted-foreground">
                          {formatRelativeTime(row.updatedAt, nowMs)}
                        </td>
                        <td className="py-3 pr-2 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <button
                                  type="button"
                                  aria-label={`Actions for ${row.name}`}
                                  className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground opacity-100 transition-[opacity,background-color,color] hover:bg-accent hover:text-foreground focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 [@media(pointer:coarse)]:opacity-100"
                                />
                              }
                            >
                              <AppIcon icon={ThreeDotsMenuHorizontalIcon} size={15} />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="min-w-44">
                              <DropdownMenuGroup>
                                <DropdownMenuItem
                                  onClick={() =>
                                    row.kind === "folder"
                                      ? setScope(row.id)
                                      : setActivePage(row.id)
                                  }
                                >
                                  <AppIcon
                                    icon={row.kind === "folder" ? FolderIcon : File02Icon}
                                    size={14}
                                    className="text-muted-foreground"
                                  />
                                  Open
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() =>
                                    setEditing({
                                      kind: row.kind,
                                      id: row.id,
                                      draft: row.name,
                                    })
                                  }
                                >
                                  <AppIcon
                                    icon={PencilEditIcon}
                                    size={14}
                                    className="text-muted-foreground"
                                  />
                                  Rename
                                </DropdownMenuItem>
                                {row.kind === "folder" ? (
                                  <DropdownMenuItem
                                    onClick={() => createFile(undefined, row.id)}
                                  >
                                    <AppIcon
                                      icon={PlusIcon}
                                      size={14}
                                      className="text-muted-foreground"
                                    />
                                    New file inside
                                  </DropdownMenuItem>
                                ) : null}
                                {row.kind === "file" && folders.length > 0 ? (
                                  <DropdownMenuSub>
                                    <DropdownMenuSubTrigger>
                                      <AppIcon
                                        icon={FolderIcon}
                                        size={14}
                                        className="text-muted-foreground"
                                      />
                                      Move to…
                                    </DropdownMenuSubTrigger>
                                    <DropdownMenuSubContent>
                                      <DropdownMenuGroup>
                                        <DropdownMenuItem
                                          onClick={() => moveFileToFolder(row.id, null)}
                                          disabled={row.file.folderId === null}
                                        >
                                          Vault root
                                        </DropdownMenuItem>
                                        {folders.map((target) => (
                                          <DropdownMenuItem
                                            key={target.id}
                                            onClick={() => moveFileToFolder(row.id, target.id)}
                                            disabled={row.file.folderId === target.id}
                                          >
                                            {target.path}
                                          </DropdownMenuItem>
                                        ))}
                                      </DropdownMenuGroup>
                                    </DropdownMenuSubContent>
                                  </DropdownMenuSub>
                                ) : null}
                              </DropdownMenuGroup>
                              <DropdownMenuSeparator />
                              <DropdownMenuGroup>
                                <DropdownMenuItem
                                  variant="destructive"
                                  onClick={() =>
                                    row.kind === "folder"
                                      ? deleteFolder(row.id)
                                      : deletePage(row.id)
                                  }
                                >
                                  <AppIcon icon={DeleteDustbin01Icon} size={14} />
                                  Delete {row.kind}
                                </DropdownMenuItem>
                              </DropdownMenuGroup>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
