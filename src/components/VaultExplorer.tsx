"use client";

import {
  CheckTickCircleIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  DeleteDustbin01Icon,
  File02Icon,
  FolderIcon,
  HomeIcon,
  InformationCircleIcon,
  PencilEditIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  Settings01Icon,
  SidebarMenuIcon,
  ThreeDotsMenuHorizontalIcon,
} from "@pikaicons/core-free";
import { useMemo, useState } from "react";
import { AppIcon } from "@/components/icon";
import { ModeToggle } from "@/components/mode-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDiagramStore } from "@/src/store/useDiagramStore";
import type { VaultFile, VaultFolder } from "@/src/types/vault";

export function VaultExplorer() {
  const vaultExplorerOpen = useDiagramStore((s) => s.vaultExplorerOpen);
  const setVaultExplorerOpen = useDiagramStore((s) => s.setVaultExplorerOpen);
  const vaults = useDiagramStore((s) => s.vaults);
  const activeVaultId = useDiagramStore((s) => s.activeVaultId);
  const folders = useDiagramStore((s) => s.folders);
  const files = useDiagramStore((s) => s.files);
  const activePageId = useDiagramStore((s) => s.activePageId);
  const activeView = useDiagramStore((s) => s.activeView);

  const setActiveView = useDiagramStore((s) => s.setActiveView);
  const setCommandOpen = useDiagramStore((s) => s.setCommandOpen);
  const setVaultModalOpen = useDiagramStore((s) => s.setVaultModalOpen);
  const switchVault = useDiagramStore((s) => s.switchVault);
  const removeVaultFromList = useDiagramStore((s) => s.removeVaultFromList);
  const refreshActiveVault = useDiagramStore((s) => s.refreshActiveVault);

  const createFolder = useDiagramStore((s) => s.createFolder);
  const renameFolder = useDiagramStore((s) => s.renameFolder);
  const deleteFolder = useDiagramStore((s) => s.deleteFolder);
  const createFile = useDiagramStore((s) => s.createFile);
  const renamePage = useDiagramStore((s) => s.renamePage);
  const deletePage = useDiagramStore((s) => s.deletePage);
  const moveFileToFolder = useDiagramStore((s) => s.moveFileToFolder);
  const setActivePage = useDiagramStore((s) => s.setActivePage);

  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState<{
    kind: "folder" | "file";
    id: string;
    draft: string;
  } | null>(null);

  const activeVault = vaults.find((v) => v.id === activeVaultId) ?? vaults[0];

  const { rootFolders, rootFiles, childFoldersMap, folderFilesMap } = useMemo(() => {
    const childFolders = new Map<string, VaultFolder[]>();
    const filesInFolder = new Map<string, VaultFile[]>();
    const topFolders: VaultFolder[] = [];
    const topFiles: VaultFile[] = [];

    for (const folder of folders) {
      if (folder.parentId) {
        const list = childFolders.get(folder.parentId) ?? [];
        list.push(folder);
        childFolders.set(folder.parentId, list);
      } else {
        topFolders.push(folder);
      }
    }

    for (const file of files) {
      if (file.folderId) {
        const list = filesInFolder.get(file.folderId) ?? [];
        list.push(file);
        filesInFolder.set(file.folderId, list);
      } else {
        topFiles.push(file);
      }
    }

    return {
      rootFolders: topFolders.sort((a, b) => a.name.localeCompare(b.name)),
      rootFiles: topFiles.sort((a, b) => a.name.localeCompare(b.name)),
      childFoldersMap: childFolders,
      folderFilesMap: filesInFolder,
    };
  }, [folders, files]);

  const collapsed = !vaultExplorerOpen;

  const isExpanded = (id: string) => expanded.has(id);
  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const ensureExpanded = (id: string) => {
    setExpanded((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const handleNewFolder = (parentId: string | null) => {
    const created = createFolder("New Folder", parentId);
    if (parentId) ensureExpanded(parentId);
    if (created) {
      ensureExpanded(created.id);
      setEditing({ kind: "folder", id: created.id, draft: created.name });
    }
  };

  const handleNewFile = (folderId: string | null) => {
    const page = createFile(undefined, folderId);
    if (folderId) ensureExpanded(folderId);
    setEditing({ kind: "file", id: page.id, draft: page.name });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshActiveVault();
    } finally {
      setRefreshing(false);
    }
  };

  const commitEdit = () => {
    if (!editing) return;
    if (editing.kind === "folder") {
      renameFolder(editing.id, editing.draft);
    } else {
      renamePage(editing.id, editing.draft);
    }
    setEditing(null);
  };

  const expandAll = () => {
    setExpanded(new Set(folders.map((f) => f.id)));
  };

  const collapseAll = () => {
    setExpanded(new Set());
  };

  const navBtnCls = (isActive: boolean) =>
    `flex h-8 w-full items-center rounded-lg text-[13px] font-medium transition-colors ${
      collapsed ? "justify-center px-0" : "gap-2.5 px-2.5 text-left"
    } ${
      isActive
        ? "bg-sidebar-accent text-sidebar-accent-foreground"
        : "text-sidebar-foreground/85 hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground"
    }`;

  const renderFileRow = (file: VaultFile, depth: number) => {
    const active = activeView === "canvas" && file.id === activePageId;
    const isEditingThis = editing?.kind === "file" && editing.id === file.id;
    const paddingLeft = 10 + depth * 14;

    return (
      <div
        key={file.id}
        className={`group flex items-center gap-1 rounded-lg pr-1 transition-colors ${
          active
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-sidebar-foreground/85 hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground"
        }`}
        style={{ paddingLeft }}
      >
        {isEditingThis ? (
          <input
            autoFocus
            type="text"
            value={editing.draft}
            onChange={(e) => setEditing({ ...editing, draft: e.target.value })}
            onBlur={commitEdit}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitEdit();
              else if (e.key === "Escape") setEditing(null);
            }}
            className="my-1 h-7 min-w-0 flex-1 rounded-md border border-brand-purple bg-background px-2 text-xs text-foreground"
          />
        ) : (
          <button
            type="button"
            onClick={() => setActivePage(file.id)}
            onDoubleClick={() =>
              setEditing({ kind: "file", id: file.id, draft: file.name })
            }
            className="flex h-8 min-w-0 flex-1 items-center gap-2.5 text-left text-[13px] font-medium leading-none"
          >
            <AppIcon
              icon={File02Icon}
              size={15}
              strokeWidth={1.65}
              className={active ? "text-brand-purple" : "text-muted-foreground"}
            />
            <span className="truncate">{file.name}</span>
          </button>
        )}

        {!isEditingThis ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  aria-label={`Actions for ${file.name}`}
                  className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100"
                />
              }
            >
              <AppIcon icon={ThreeDotsMenuHorizontalIcon} size={14} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-40">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={() =>
                    setEditing({ kind: "file", id: file.id, draft: file.name })
                  }
                >
                  <AppIcon icon={PencilEditIcon} size={14} className="text-muted-foreground" />
                  Rename
                </DropdownMenuItem>
                {folders.length > 0 ? (
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <AppIcon icon={FolderIcon} size={14} className="text-muted-foreground" />
                      Move to…
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          onClick={() => moveFileToFolder(file.id, null)}
                          disabled={file.folderId === null}
                        >
                          Vault root
                        </DropdownMenuItem>
                        {folders.map((target) => (
                          <DropdownMenuItem
                            key={target.id}
                            onClick={() => moveFileToFolder(file.id, target.id)}
                            disabled={file.folderId === target.id}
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
                  onClick={() => deletePage(file.id)}
                >
                  <AppIcon icon={DeleteDustbin01Icon} size={14} />
                  Delete file
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
    );
  };

  const renderFolder = (folder: VaultFolder, depth: number) => {
    const open = isExpanded(folder.id);
    const subFolders = (childFoldersMap.get(folder.id) ?? []).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    const folderFiles = (folderFilesMap.get(folder.id) ?? []).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    const isEditingThis = editing?.kind === "folder" && editing.id === folder.id;
    const paddingLeft = 6 + depth * 14;

    return (
      <div key={folder.id} className="flex flex-col gap-0.5">
        <div
          className="group flex items-center gap-0.5 rounded-lg pr-1 text-sidebar-foreground transition-colors hover:bg-sidebar-accent/70"
          style={{ paddingLeft }}
        >
          <button
            type="button"
            onClick={() => toggleExpand(folder.id)}
            aria-label={`${open ? "Collapse" : "Expand"} ${folder.name}`}
            aria-expanded={open}
            className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground/80 transition-colors hover:text-foreground"
          >
            <AppIcon
              icon={open ? ChevronDownIcon : ChevronRightIcon}
              size={13}
              strokeWidth={1.75}
            />
          </button>

          {isEditingThis ? (
            <input
              autoFocus
              type="text"
              value={editing.draft}
              onChange={(e) => setEditing({ ...editing, draft: e.target.value })}
              onBlur={commitEdit}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitEdit();
                else if (e.key === "Escape") setEditing(null);
              }}
              className="my-1 h-7 min-w-0 flex-1 rounded-md border border-brand-purple bg-background px-2 text-xs text-foreground"
            />
          ) : (
            <button
              type="button"
              onClick={() => toggleExpand(folder.id)}
              onDoubleClick={() =>
                setEditing({ kind: "folder", id: folder.id, draft: folder.name })
              }
              className="flex h-8 min-w-0 flex-1 items-center gap-2 text-left text-[13px] font-medium leading-none tracking-[-0.01em]"
            >
              <AppIcon
                icon={FolderIcon}
                size={15}
                strokeWidth={1.65}
                className="text-brand-purple"
              />
              <span className="truncate">{folder.name}</span>
              <span className="ml-auto font-mono text-[11px] tabular-nums text-muted-foreground/70 group-hover:hidden">
                {folderFiles.length + subFolders.length}
              </span>
            </button>
          )}

          {!isEditingThis ? (
            <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
              <button
                type="button"
                onClick={() => handleNewFile(folder.id)}
                title={`New file in ${folder.name}`}
                aria-label={`New file in ${folder.name}`}
                className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <AppIcon icon={PlusIcon} size={13} />
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      aria-label={`Actions for folder ${folder.name}`}
                      className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                    />
                  }
                >
                  <AppIcon icon={ThreeDotsMenuHorizontalIcon} size={14} />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-40">
                  <DropdownMenuGroup>
                    <DropdownMenuItem onClick={() => handleNewFile(folder.id)}>
                      <AppIcon icon={File02Icon} size={14} className="text-muted-foreground" />
                      New file inside
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleNewFolder(folder.id)}>
                      <AppIcon icon={FolderIcon} size={14} className="text-muted-foreground" />
                      New subfolder
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() =>
                        setEditing({
                          kind: "folder",
                          id: folder.id,
                          draft: folder.name,
                        })
                      }
                    >
                      <AppIcon icon={PencilEditIcon} size={14} className="text-muted-foreground" />
                      Rename folder
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => deleteFolder(folder.id)}
                    >
                      <AppIcon icon={DeleteDustbin01Icon} size={14} />
                      Delete folder
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : null}
        </div>

        {open ? (
          <div className="flex flex-col gap-0.5">
            {subFolders.map((sub) => renderFolder(sub, depth + 1))}
            {folderFiles.map((file) => renderFileRow(file, depth + 1))}
            {subFolders.length === 0 && folderFiles.length === 0 ? (
              <div
                className="py-1 text-[11px] text-muted-foreground"
                style={{ paddingLeft: paddingLeft + 26 }}
              >
                Empty folder
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <aside
      aria-label="Vault sidebar"
      data-collapsed={collapsed ? "true" : "false"}
      className={`absolute inset-y-0 left-0 z-30 flex h-full shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:static ${
        collapsed ? "w-14" : "w-64"
      }`}
    >
      {/* Micro top utility icon row */}
      <div className={`flex h-11 shrink-0 items-center ${collapsed ? "justify-center px-1.5" : "justify-between px-2.5"}`}>
        <button
          type="button"
          onClick={() => setVaultExplorerOpen(!vaultExplorerOpen)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
        >
          <AppIcon icon={SidebarMenuIcon} size={15} strokeWidth={1.65} />
        </button>

        {!collapsed ? (
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={refreshing}
              aria-label="Refresh vault from disk"
              title="Refresh vault"
              className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground disabled:opacity-50"
            >
              <AppIcon
                icon={RefreshIcon}
                size={15}
                strokeWidth={1.65}
                className={refreshing ? "animate-spin" : ""}
              />
            </button>
            <button
              type="button"
              onClick={() => handleNewFile(null)}
              aria-label="Create new diagram file"
              title="New file"
              className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
            >
              <AppIcon icon={PencilEditIcon} size={15} strokeWidth={1.65} />
            </button>
          </div>
        ) : null}
      </div>

      {/* Recessed search trigger */}
      <div className={collapsed ? "px-2 pb-2.5" : "px-2.5 pb-2.5"}>
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          aria-label="Search files and commands (Ctrl+K)"
          title="Search files (Ctrl+K)"
          className={`flex h-8 w-full items-center rounded-lg border border-sidebar-border bg-background/60 text-xs text-muted-foreground transition-colors hover:border-border hover:text-foreground ${
            collapsed ? "justify-center px-0" : "gap-2 px-2.5"
          }`}
        >
          <AppIcon icon={SearchIcon} size={14} strokeWidth={1.65} />
          {!collapsed ? <span className="flex-1 truncate text-left">Search files</span> : null}
          {!collapsed ? (
            <kbd className="rounded border border-sidebar-border bg-sidebar-accent/70 px-1.5 py-px font-mono text-[11px] leading-tight text-muted-foreground">
              Ctrl+K
            </kbd>
          ) : null}
        </button>
      </div>

      {/* Calm primary navigation stack */}
      <nav aria-label="Workspace navigation" className={`flex flex-col gap-0.5 pb-3 ${collapsed ? "px-2" : "px-2"}`}>
        <button
          type="button"
          onClick={() => setActiveView("home")}
          title="Home"
          aria-label="Home"
          className={navBtnCls(activeView === "home")}
        >
          <AppIcon
            icon={HomeIcon}
            size={15}
            strokeWidth={1.65}
            className={activeView === "home" ? "text-foreground" : "text-muted-foreground"}
          />
          {!collapsed ? <span>Home</span> : null}
        </button>
        <button
          type="button"
          onClick={() => handleNewFile(null)}
          title="New file"
          aria-label="New file"
          className={navBtnCls(false)}
        >
          <AppIcon icon={PencilEditIcon} size={15} strokeWidth={1.65} className="text-muted-foreground" />
          {!collapsed ? <span>New file</span> : null}
        </button>
        <button
          type="button"
          onClick={() => handleNewFolder(null)}
          title="New folder"
          aria-label="New folder"
          className={navBtnCls(false)}
        >
          <AppIcon icon={FolderIcon} size={15} strokeWidth={1.65} className="text-muted-foreground" />
          {!collapsed ? <span>New folder</span> : null}
        </button>
      </nav>

      {!collapsed ? (
        <>
          {/* Vault root section header */}
          <div className="flex items-center justify-between gap-2 px-3 pt-1 pb-1.5">
            <span className="text-[11px] font-medium tracking-wide text-muted-foreground">
              Vault root
            </span>
            <div className="flex items-center gap-0.5">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      aria-label="Vault root actions"
                      title="Vault root options"
                      className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
                    />
                  }
                >
                  <AppIcon icon={ThreeDotsMenuHorizontalIcon} size={14} strokeWidth={1.75} />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-44">
                  <DropdownMenuGroup>
                    <DropdownMenuItem onClick={() => handleNewFile(null)}>
                      <AppIcon icon={File02Icon} size={14} className="text-muted-foreground" />
                      New file in root
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleNewFolder(null)}>
                      <AppIcon icon={FolderIcon} size={14} className="text-muted-foreground" />
                      New folder
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => void handleRefresh()}>
                      <AppIcon icon={RefreshIcon} size={14} className="text-muted-foreground" />
                      Refresh from disk
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  {folders.length > 0 ? (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuItem onClick={expandAll}>
                          Expand all folders
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={collapseAll}>
                          Collapse all folders
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </>
                  ) : null}
                </DropdownMenuContent>
              </DropdownMenu>

              <button
                type="button"
                onClick={() => handleNewFile(null)}
                aria-label="New file in vault root"
                title="New file in vault root"
                className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
              >
                <AppIcon icon={PlusIcon} size={14} strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* Tree contents */}
          <nav
            aria-label="Vault files and folders"
            className="af-scroll flex flex-1 flex-col gap-0.5 overflow-y-auto px-2 pb-3"
          >
            {rootFolders.map((folder) => renderFolder(folder, 0))}
            {rootFiles.map((file) => renderFileRow(file, 0))}

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="mt-1 flex h-8 w-full items-center gap-2 rounded-lg px-2.5 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent/70 hover:text-foreground"
                  />
                }
              >
                <AppIcon icon={PlusIcon} size={14} strokeWidth={1.65} />
                <span>Add new</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="min-w-44">
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => handleNewFile(null)}>
                    <AppIcon icon={File02Icon} size={14} className="text-muted-foreground" />
                    New file in root
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleNewFolder(null)}>
                    <AppIcon icon={FolderIcon} size={14} className="text-muted-foreground" />
                    New folder
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>
        </>
      ) : (
        <div className="flex-1" />
      )}

      {/* Bottom utility footer matching Threadboard */}
      <div className="shrink-0 border-t border-sidebar-border">
        <div className={collapsed ? "flex justify-center px-2 pt-2 pb-1" : "px-2 pt-2 pb-1"}>
          <button
            type="button"
            onClick={() => setVaultModalOpen("create")}
            aria-label="Vault settings"
            title="Vault settings"
            className={
              collapsed
                ? "inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent/70 hover:text-foreground"
                : "flex h-8 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent/70 hover:text-foreground"
            }
          >
            <AppIcon icon={Settings01Icon} size={15} strokeWidth={1.65} />
            {!collapsed ? <span>Vault settings</span> : null}
          </button>
        </div>

        <div className={collapsed ? "flex flex-col items-center gap-1 px-2 pb-2.5" : "flex items-center justify-between gap-1 px-2 pb-2.5"}>
          {!collapsed ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    aria-label="Switch vault"
                    title={activeVault?.path ?? "Switch vault"}
                    className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 text-left text-xs font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent"
                  />
                }
              >
                <div className="flex size-5 shrink-0 items-center justify-center rounded-md bg-brand-purple-soft text-brand-purple">
                  <AppIcon icon={FolderIcon} size={12} strokeWidth={1.85} />
                </div>
                <span className="truncate">{activeVault?.name ?? "Vault"}</span>
                <AppIcon
                  icon={ChevronDownIcon}
                  size={12}
                  className="shrink-0 text-muted-foreground"
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="min-w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Vaults</DropdownMenuLabel>
                  {vaults.map((v) => {
                    const isActive = v.id === activeVault?.id;
                    return (
                      <DropdownMenuItem
                        key={v.id}
                        onClick={() => void switchVault(v.id)}
                      >
                        <AppIcon icon={FolderIcon} size={14} className="text-muted-foreground" />
                        <span className="flex-1 truncate font-medium">{v.name}</span>
                        {isActive ? (
                          <AppIcon icon={CheckTickCircleIcon} size={14} className="text-brand-purple" />
                        ) : null}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => setVaultModalOpen("create")}>
                    <AppIcon icon={PlusIcon} size={14} className="text-muted-foreground" />
                    Create new vault…
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setVaultModalOpen("open")}>
                    <AppIcon icon={FolderIcon} size={14} className="text-muted-foreground" />
                    Open existing folder…
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                {activeVault ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => void removeVaultFromList(activeVault.id)}
                      >
                        <AppIcon icon={DeleteDustbin01Icon} size={14} />
                        Remove vault from list
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}

          <div className={collapsed ? "flex flex-col items-center gap-1" : "flex shrink-0 items-center gap-0.5"}>
            <ModeToggle
              variant="ghost"
              size="icon-sm"
              iconSize={15}
              strokeWidth={1.65}
              className="rounded-lg text-muted-foreground hover:text-foreground"
            />
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Open command palette and shortcuts"
              title="Shortcuts & commands (Ctrl+K)"
              className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
            >
              <AppIcon icon={InformationCircleIcon} size={15} strokeWidth={1.65} />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
