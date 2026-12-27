"use client";

import {
  ChevronDownIcon,
  ChevronRightIcon,
  DeleteDustbin01Icon,
  File02Icon,
  FolderIcon,
  PencilEditIcon,
  PlusIcon,
  ThreeDotsMenuHorizontalIcon,
} from "@pikaicons/core-free";
import { useMemo, useState } from "react";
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

export function VaultExplorer() {
  const vaultExplorerOpen = useDiagramStore((s) => s.vaultExplorerOpen);
  const folders = useDiagramStore((s) => s.folders);
  const files = useDiagramStore((s) => s.files);
  const activePageId = useDiagramStore((s) => s.activePageId);

  const createFolder = useDiagramStore((s) => s.createFolder);
  const renameFolder = useDiagramStore((s) => s.renameFolder);
  const deleteFolder = useDiagramStore((s) => s.deleteFolder);
  const createFile = useDiagramStore((s) => s.createFile);
  const renamePage = useDiagramStore((s) => s.renamePage);
  const deletePage = useDiagramStore((s) => s.deletePage);
  const moveFileToFolder = useDiagramStore((s) => s.moveFileToFolder);
  const setActivePage = useDiagramStore((s) => s.setActivePage);

  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [editing, setEditing] = useState<{
    kind: "folder" | "file";
    id: string;
    draft: string;
  } | null>(null);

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

  if (!vaultExplorerOpen) return null;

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

  const commitEdit = () => {
    if (!editing) return;
    if (editing.kind === "folder") {
      renameFolder(editing.id, editing.draft);
    } else {
      renamePage(editing.id, editing.draft);
    }
    setEditing(null);
  };

  const renderFileRow = (file: VaultFile, depth: number) => {
    const active = file.id === activePageId;
    const isEditingThis = editing?.kind === "file" && editing.id === file.id;
    const paddingLeft = 10 + depth * 14;

    return (
      <div
        key={file.id}
        className={`group flex items-center gap-1.5 rounded-lg pr-1 transition-colors ${
          active
            ? "bg-brand-purple-soft text-brand-purple"
            : "text-sidebar-foreground hover:bg-sidebar-accent"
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
            className="my-1 h-6 min-w-0 flex-1 rounded-md border border-brand-purple bg-background px-1.5 text-xs text-foreground"
          />
        ) : (
          <button
            type="button"
            onClick={() => setActivePage(file.id)}
            onDoubleClick={() =>
              setEditing({ kind: "file", id: file.id, draft: file.name })
            }
            className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left text-xs font-medium"
          >
            <AppIcon
              icon={File02Icon}
              size={14}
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
          className="group flex items-center gap-0.5 rounded-lg pr-1 text-sidebar-foreground transition-colors hover:bg-sidebar-accent"
          style={{ paddingLeft }}
        >
          <button
            type="button"
            onClick={() => toggleExpand(folder.id)}
            aria-label={`${open ? "Collapse" : "Expand"} ${folder.name}`}
            aria-expanded={open}
            className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
          >
            <AppIcon
              icon={open ? ChevronDownIcon : ChevronRightIcon}
              size={13}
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
              className="my-1 h-6 min-w-0 flex-1 rounded-md border border-brand-purple bg-background px-1.5 text-xs text-foreground"
            />
          ) : (
            <button
              type="button"
              onClick={() => toggleExpand(folder.id)}
              onDoubleClick={() =>
                setEditing({ kind: "folder", id: folder.id, draft: folder.name })
              }
              className="flex min-w-0 flex-1 items-center gap-1.5 py-1.5 text-left text-xs font-medium"
            >
              <AppIcon
                icon={FolderIcon}
                size={14}
                className="text-muted-foreground"
              />
              <span className="truncate">{folder.name}</span>
              <span className="ml-auto font-mono text-[11px] tabular-nums text-muted-foreground">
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
      aria-label="Vault explorer"
      className="absolute inset-y-0 left-0 z-30 flex h-full w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:static"
    >
      {/* Root vault actions */}
      <div className="flex items-center gap-1.5 border-b border-sidebar-border px-2.5 py-2">
        <button
          type="button"
          onClick={() => handleNewFile(null)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1.5 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
        >
          <AppIcon icon={PlusIcon} size={13} />
          New file
        </button>
        <button
          type="button"
          onClick={() => handleNewFolder(null)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1.5 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
        >
          <AppIcon icon={FolderIcon} size={13} className="text-muted-foreground" />
          New folder
        </button>
      </div>

      {/* Tree contents */}
      <nav
        aria-label="Vault files and folders"
        className="af-scroll flex flex-1 flex-col gap-0.5 overflow-y-auto p-2"
      >
        {rootFolders.map((folder) => renderFolder(folder, 0))}
        {rootFiles.map((file) => renderFileRow(file, 0))}

        {rootFolders.length === 0 && rootFiles.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-8 text-center">
            <div className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground">
              <AppIcon icon={FolderIcon} size={18} />
            </div>
            <p className="text-xs font-medium text-foreground">This vault is empty</p>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Create a file right in the vault root or organize designs inside folders.
            </p>
          </div>
        ) : null}
      </nav>
    </aside>
  );
}
