"use client";

import {
  addEdge,
  type Connection,
  type EdgeChangeset,
  type NodeChangeset,
} from "@xyflow/react";
import { create } from "zustand";
import { autoLayoutDiagram, type LayoutDirection } from "@/src/lib/layout";
import { createDefaultNode, makeId } from "@/src/lib/nodeFactory";
import { LLD_TEMPLATES } from "@/src/lib/templates";
import {
  createVault,
  fileNameForDiagram,
  joinPosixPath,
  loadVaultContents,
  loadVaultRegistry,
  openExistingVault,
  persistVaultFileDelete,
  persistVaultFileMove,
  persistVaultFileWrite,
  persistVaultFolderCreate,
  persistVaultFolderDelete,
  persistVaultFolderRename,
  saveVaultRegistry,
} from "@/src/lib/vaultStorage";
import type {
  ArchFlowDocument,
  DiagramPage,
  EdgeRouteStyle,
  GridVariant,
  LldEdge,
  LldNode,
  LldNodeData,
  LldNodeKind,
  UmlEdgeData,
  UmlRelationType,
} from "@/src/types/lld";
import type { VaultEntry, VaultFile, VaultFolder } from "@/src/types/vault";

const MAX_HISTORY = 50;

function clonePages(pages: DiagramPage[]): DiagramPage[] {
  return JSON.parse(JSON.stringify(pages)) as DiagramPage[];
}

function fileFromPage(
  page: DiagramPage,
  existing: VaultFile | undefined,
  folders: VaultFolder[]
): VaultFile {
  const folderId = existing?.folderId ?? null;
  const folder = folderId ? folders.find((f) => f.id === folderId) : undefined;
  const path =
    existing?.path ?? joinPosixPath(folder?.path, fileNameForDiagram(page.name));
  return {
    id: page.id,
    name: page.name,
    folderId,
    path,
    updatedAt: new Date().toISOString(),
    nodes: page.nodes,
    edges: page.edges,
  };
}

function pageFromFile(file: VaultFile): DiagramPage {
  return {
    id: file.id,
    name: file.name,
    nodes: file.nodes,
    edges: file.edges,
  };
}

function collectDescendantFolderIds(
  rootFolderId: string,
  folders: VaultFolder[]
): Set<string> {
  const ids = new Set<string>([rootFolderId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const folder of folders) {
      if (folder.parentId && ids.has(folder.parentId) && !ids.has(folder.id)) {
        ids.add(folder.id);
        changed = true;
      }
    }
  }
  return ids;
}

interface Snapshot {
  pages: DiagramPage[];
  activePageId: string;
}

export type VaultModalMode = "create" | "open" | null;
export type WorkspaceView = "home" | "canvas";

interface DiagramStore {
  hydrated: boolean;
  vaults: VaultEntry[];
  activeVaultId: string | null;
  folders: VaultFolder[];
  files: VaultFile[];
  vaultModalOpen: VaultModalMode;
  vaultExplorerOpen: boolean;
  activeView: WorkspaceView;

  pages: DiagramPage[];
  activePageId: string;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  clipboard: LldNode | null;
  past: Snapshot[];
  future: Snapshot[];

  // UI preferences (Threadboard: no surprise panels auto-opening)
  snapToGrid: boolean;
  gridVariant: GridVariant;
  showMinimap: boolean;
  defaultRelation: UmlRelationType;
  defaultRouteStyle: EdgeRouteStyle;
  leftOpen: boolean;
  rightOpen: boolean;
  codeDrawerOpen: boolean;
  commandOpen: boolean;
  importOpen: boolean;
  focusNodeRequest: { nodeId: string; nonce: number } | null;

  // Hydration & persistence
  hydrate: () => void;
  persist: () => void;

  // Vault management
  createVaultAndActivate: (params: {
    name: string;
    parentPath: string;
    includeStarters: boolean;
  }) => Promise<void>;
  openVaultAndActivate: (path: string) => Promise<void>;
  refreshActiveVault: () => Promise<void>;
  switchVault: (vaultId: string) => Promise<void>;
  setActiveView: (view: WorkspaceView) => void;
  removeVaultFromList: (vaultId: string) => Promise<void>;
  createFolder: (name: string, parentId?: string | null) => VaultFolder | null;
  renameFolder: (folderId: string, name: string) => void;
  deleteFolder: (folderId: string) => void;
  createFile: (name?: string, folderId?: string | null) => DiagramPage;
  moveFileToFolder: (fileId: string, targetFolderId: string | null) => void;
  setVaultExplorerOpen: (open: boolean) => void;
  setVaultModalOpen: (mode: VaultModalMode) => void;

  // Page management (mapped to active vault files)
  setActivePage: (pageId: string) => void;
  addPage: (name?: string, folderId?: string | null) => void;
  renamePage: (pageId: string, name: string) => void;
  deletePage: (pageId: string) => void;

  // Canvas events
  onNodesChange: (changes: NodeChangeset<LldNode>) => void;
  onEdgesChange: (changes: EdgeChangeset<LldEdge>) => void;
  onConnect: (connection: Connection) => void;
  setSelection: (nodeId: string | null, edgeId: string | null) => void;

  // Mutations
  addNode: (kind: LldNodeKind, position: { x: number; y: number }) => LldNode;
  updateNodeData: (nodeId: string, patch: Partial<LldNodeData>) => void;
  updateEdgeData: (edgeId: string, patch: Partial<UmlEdgeData>) => void;
  reverseEdge: (edgeId: string) => void;
  toggleNodeLock: (nodeId: string) => void;
  duplicateSelectedNode: () => void;
  copySelectedNode: () => void;
  pasteClipboardNode: () => void;
  deleteSelected: () => void;
  applyAutoLayout: (direction: LayoutDirection) => void;
  loadTemplate: (templateId: string, mode?: "replace" | "new-page") => void;
  importDocument: (doc: ArchFlowDocument) => void;
  clearActivePage: () => void;

  // History
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;

  // UI toggles
  toggleSnapToGrid: () => void;
  setGridVariant: (v: GridVariant) => void;
  toggleMinimap: () => void;
  setDefaultRelation: (r: UmlRelationType) => void;
  setDefaultRouteStyle: (s: EdgeRouteStyle) => void;
  setLeftOpen: (open: boolean) => void;
  setRightOpen: (open: boolean) => void;
  setCodeDrawerOpen: (open: boolean) => void;
  setCommandOpen: (open: boolean) => void;
  setImportOpen: (open: boolean) => void;
  requestFocusNode: (nodeId: string) => void;
}

function updateActivePage(
  pages: DiagramPage[],
  activePageId: string,
  updater: (page: DiagramPage) => DiagramPage
): DiagramPage[] {
  return pages.map((p) => (p.id === activePageId ? updater(p) : p));
}

function syncFilesWithPages(
  pages: DiagramPage[],
  prevFiles: VaultFile[],
  folders: VaultFolder[]
): VaultFile[] {
  const prevById = new Map(prevFiles.map((f) => [f.id, f]));
  return pages.map((p) => fileFromPage(p, prevById.get(p.id), folders));
}

function uniqueFilePath(
  name: string,
  folderPath: string | undefined,
  existingFiles: VaultFile[],
  ignoreId?: string
): string {
  const baseFile = fileNameForDiagram(name);
  let candidate = joinPosixPath(folderPath, baseFile);
  let counter = 2;
  const taken = new Set(
    existingFiles.filter((f) => f.id !== ignoreId).map((f) => f.path.toLowerCase())
  );
  while (taken.has(candidate.toLowerCase())) {
    const stem = baseFile.replace(/\.archflow\.json$/i, "");
    candidate = joinPosixPath(folderPath, `${stem}-${counter}.archflow.json`);
    counter += 1;
  }
  return candidate;
}

function uniqueFolderName(
  desired: string,
  parentId: string | null,
  folders: VaultFolder[],
  ignoreId?: string
): string {
  const base = desired.trim().replace(/[\\/]+/g, "-") || "New Folder";
  const taken = new Set(
    folders
      .filter((f) => f.parentId === parentId && f.id !== ignoreId)
      .map((f) => f.name.toLowerCase())
  );
  if (!taken.has(base.toLowerCase())) return base;
  let counter = 2;
  while (taken.has(`${base} ${counter}`.toLowerCase())) counter += 1;
  return `${base} ${counter}`;
}

export const useDiagramStore = create<DiagramStore>((set, get) => ({
  hydrated: false,
  vaults: [],
  activeVaultId: null,
  folders: [],
  files: [],
  vaultModalOpen: null,
  vaultExplorerOpen: true,
  activeView: "home",

  pages: [],
  activePageId: "",
  selectedNodeId: null,
  selectedEdgeId: null,
  clipboard: null,
  past: [],
  future: [],

  snapToGrid: true,
  gridVariant: "dots",
  showMinimap: false,
  defaultRelation: "association",
  defaultRouteStyle: "smoothstep",
  leftOpen: false,
  rightOpen: false,
  codeDrawerOpen: false,
  commandOpen: false,
  importOpen: false,
  focusNodeRequest: null,

  hydrate: () => {
    if (get().hydrated || typeof window === "undefined") return;
    void (async () => {
      try {
        const registry = await loadVaultRegistry();
        if (registry.vaults.length === 0) {
          set({
            vaults: [],
            activeVaultId: null,
            folders: [],
            files: [],
            pages: [],
            activePageId: "",
            hydrated: true,
          });
          return;
        }
        const activeVault =
          registry.vaults.find((v) => v.id === registry.activeVaultId) ??
          registry.vaults[0];
        const contents = await loadVaultContents(activeVault);
        const pages = contents.files.map(pageFromFile);
        set({
          vaults: registry.vaults,
          activeVaultId: activeVault.id,
          folders: contents.folders,
          files: contents.files,
          pages,
          activePageId: pages[0]?.id ?? "",
          hydrated: true,
        });
      } catch {
        set({ hydrated: true });
      }
    })();
  },

  persist: () => {
    if (typeof window === "undefined") return;
    const { vaults, activeVaultId, pages, files, folders, activePageId } = get();
    const vault = vaults.find((v) => v.id === activeVaultId);
    if (!vault) return;

    const syncedFiles = syncFilesWithPages(pages, files, folders);
    set({ files: syncedFiles });

    const activeFile = syncedFiles.find((f) => f.id === activePageId);
    if (activeFile) {
      void persistVaultFileWrite(vault, activeFile, folders, syncedFiles).catch(() => {});
    }
  },

  createVaultAndActivate: async ({ name, parentPath, includeStarters }) => {
    const snapshot = await createVault({ name, parentPath, includeStarters });
    const nextVaults = [
      ...get().vaults.filter((v) => v.id !== snapshot.vault.id),
      snapshot.vault,
    ];
    await saveVaultRegistry({
      schemaVersion: 1,
      vaults: nextVaults,
      activeVaultId: snapshot.vault.id,
    });
    const pages = snapshot.files.map(pageFromFile);
    set({
      vaults: nextVaults,
      activeVaultId: snapshot.vault.id,
      folders: snapshot.folders,
      files: snapshot.files,
      pages,
      activePageId: pages[0]?.id ?? "",
      selectedNodeId: null,
      selectedEdgeId: null,
      past: [],
      future: [],
      vaultModalOpen: null,
      vaultExplorerOpen: true,
    });
  },

  openVaultAndActivate: async (path) => {
    const snapshot = await openExistingVault(path);
    const existingIdx = get().vaults.findIndex(
      (v) => v.path === snapshot.vault.path || v.id === snapshot.vault.id
    );
    const nextVaults =
      existingIdx >= 0
        ? get().vaults.map((v, i) => (i === existingIdx ? snapshot.vault : v))
        : [...get().vaults, snapshot.vault];
    await saveVaultRegistry({
      schemaVersion: 1,
      vaults: nextVaults,
      activeVaultId: snapshot.vault.id,
    });
    const pages = snapshot.files.map(pageFromFile);
    set({
      vaults: nextVaults,
      activeVaultId: snapshot.vault.id,
      folders: snapshot.folders,
      files: snapshot.files,
      pages,
      activePageId: pages[0]?.id ?? "",
      selectedNodeId: null,
      selectedEdgeId: null,
      past: [],
      future: [],
      vaultModalOpen: null,
      vaultExplorerOpen: true,
      activeView: "home",
    });
  },

  refreshActiveVault: async () => {
    const vault = get().vaults.find((v) => v.id === get().activeVaultId);
    if (!vault) return;
    const contents = await loadVaultContents(vault);
    const pages = contents.files.map(pageFromFile);
    const currentId = get().activePageId;
    const nextActiveId = pages.some((p) => p.id === currentId)
      ? currentId
      : (pages[0]?.id ?? "");
    set({
      folders: contents.folders,
      files: contents.files,
      pages,
      activePageId: nextActiveId,
    });
  },

  setActiveView: (activeView) => set({ activeView }),

  switchVault: async (vaultId) => {
    const vault = get().vaults.find((v) => v.id === vaultId);
    if (!vault) return;
    await saveVaultRegistry({
      schemaVersion: 1,
      vaults: get().vaults,
      activeVaultId: vaultId,
    });
    const contents = await loadVaultContents(vault);
    const pages = contents.files.map(pageFromFile);
    set({
      activeVaultId: vaultId,
      folders: contents.folders,
      files: contents.files,
      pages,
      activePageId: pages[0]?.id ?? "",
      selectedNodeId: null,
      selectedEdgeId: null,
      past: [],
      future: [],
    });
  },

  removeVaultFromList: async (vaultId) => {
    const remaining = get().vaults.filter((v) => v.id !== vaultId);
    const nextActive = remaining[0] ?? null;
    await saveVaultRegistry({
      schemaVersion: 1,
      vaults: remaining,
      activeVaultId: nextActive?.id ?? null,
    });
    if (!nextActive) {
      set({
        vaults: [],
        activeVaultId: null,
        folders: [],
        files: [],
        pages: [],
        activePageId: "",
        selectedNodeId: null,
        selectedEdgeId: null,
        vaultExplorerOpen: false,
      });
      return;
    }
    const contents = await loadVaultContents(nextActive);
    const pages = contents.files.map(pageFromFile);
    set({
      vaults: remaining,
      activeVaultId: nextActive.id,
      folders: contents.folders,
      files: contents.files,
      pages,
      activePageId: pages[0]?.id ?? "",
      selectedNodeId: null,
      selectedEdgeId: null,
      past: [],
      future: [],
    });
  },

  createFolder: (rawName, parentId = null) => {
    const { vaults, activeVaultId, folders, files } = get();
    const vault = vaults.find((v) => v.id === activeVaultId);
    if (!vault) return null;

    const parent = parentId ? folders.find((f) => f.id === parentId) : undefined;
    const name = uniqueFolderName(rawName, parentId, folders);
    const folder: VaultFolder = {
      id: makeId("folder"),
      name,
      parentId: parent?.id ?? null,
      path: joinPosixPath(parent?.path, name),
      createdAt: new Date().toISOString(),
    };
    const nextFolders = [...folders, folder];
    set({ folders: nextFolders });
    void persistVaultFolderCreate(vault, folder, nextFolders, files).catch(() => {});
    return folder;
  },

  renameFolder: (folderId, rawName) => {
    const { vaults, activeVaultId, folders, files } = get();
    const vault = vaults.find((v) => v.id === activeVaultId);
    const target = folders.find((f) => f.id === folderId);
    if (!vault || !target) return;

    const nextName = uniqueFolderName(rawName, target.parentId, folders, folderId);
    if (nextName === target.name) return;

    const parent = target.parentId
      ? folders.find((f) => f.id === target.parentId)
      : undefined;
    const oldPath = target.path;
    const newPath = joinPosixPath(parent?.path, nextName);

    const replacePrefix = (p: string) =>
      p === oldPath ? newPath : p.startsWith(`${oldPath}/`) ? `${newPath}${p.slice(oldPath.length)}` : p;

    const nextFolders = folders.map((f) =>
      f.id === folderId
        ? { ...f, name: nextName, path: newPath }
        : { ...f, path: replacePrefix(f.path) }
    );
    const nextFiles = files.map((file) => ({
      ...file,
      path: replacePrefix(file.path),
    }));

    set({ folders: nextFolders, files: nextFiles });
    void persistVaultFolderRename(vault, oldPath, nextName, nextFolders, nextFiles).catch(
      () => {}
    );
  },

  deleteFolder: (folderId) => {
    const { vaults, activeVaultId, folders, files, pages, activePageId } = get();
    const vault = vaults.find((v) => v.id === activeVaultId);
    const target = folders.find((f) => f.id === folderId);
    if (!vault || !target) return;

    const removedIds = collectDescendantFolderIds(folderId, folders);
    const nextFolders = folders.filter((f) => !removedIds.has(f.id));
    const nextFiles = files.filter((f) => !f.folderId || !removedIds.has(f.folderId));
    const nextFileIds = new Set(nextFiles.map((f) => f.id));
    const nextPages = pages.filter((p) => nextFileIds.has(p.id));
    const nextActive = nextFileIds.has(activePageId)
      ? activePageId
      : (nextPages[0]?.id ?? "");

    set({
      folders: nextFolders,
      files: nextFiles,
      pages: nextPages,
      activePageId: nextActive,
      selectedNodeId: null,
      selectedEdgeId: null,
    });
    void persistVaultFolderDelete(vault, target.path, nextFolders, nextFiles).catch(() => {});
  },

  createFile: (rawName, folderId = null) => {
    const { vaults, activeVaultId, folders, files, pages } = get();
    const id = makeId("file");
    const name = rawName?.trim() || `Diagram ${pages.length + 1}`;
    const folder = folderId ? folders.find((f) => f.id === folderId) : undefined;
    const path = uniqueFilePath(name, folder?.path, files);
    const now = new Date().toISOString();

    const newFile: VaultFile = {
      id,
      name,
      folderId: folder?.id ?? null,
      path,
      updatedAt: now,
      nodes: [],
      edges: [],
    };
    const newPage = pageFromFile(newFile);
    const nextFiles = [...files, newFile];
    const nextPages = [...pages, newPage];

    set({
      files: nextFiles,
      pages: nextPages,
      activePageId: id,
      activeView: "canvas",
      selectedNodeId: null,
      selectedEdgeId: null,
    });

    const vault = vaults.find((v) => v.id === activeVaultId);
    if (vault) {
      void persistVaultFileWrite(vault, newFile, folders, nextFiles).catch(() => {});
    }
    return newPage;
  },

  moveFileToFolder: (fileId, targetFolderId) => {
    const { vaults, activeVaultId, folders, files } = get();
    const vault = vaults.find((v) => v.id === activeVaultId);
    const target = files.find((f) => f.id === fileId);
    if (!vault || !target || target.folderId === targetFolderId) return;

    const folder = targetFolderId
      ? folders.find((f) => f.id === targetFolderId)
      : undefined;
    const oldPath = target.path;
    const newPath = uniqueFilePath(target.name, folder?.path, files, fileId);
    const updated: VaultFile = {
      ...target,
      folderId: folder?.id ?? null,
      path: newPath,
      updatedAt: new Date().toISOString(),
    };
    const nextFiles = files.map((f) => (f.id === fileId ? updated : f));
    set({ files: nextFiles });
    void persistVaultFileMove(vault, oldPath, newPath, updated, folders, nextFiles).catch(
      () => {}
    );
  },

  setVaultExplorerOpen: (vaultExplorerOpen) => set({ vaultExplorerOpen }),
  setVaultModalOpen: (vaultModalOpen) => set({ vaultModalOpen }),

  pushHistory: () => {
    const { pages, activePageId, past } = get();
    if (!activePageId) return;
    const snapshot: Snapshot = { pages: clonePages(pages), activePageId };
    const nextPast = [...past, snapshot];
    if (nextPast.length > MAX_HISTORY) nextPast.shift();
    set({ past: nextPast, future: [] });
  },

  undo: () => {
    const { past, future, pages, activePageId } = get();
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    set({
      pages: prev.pages,
      activePageId: prev.activePageId,
      past: past.slice(0, -1),
      future: [{ pages: clonePages(pages), activePageId }, ...future].slice(0, MAX_HISTORY),
      selectedNodeId: null,
      selectedEdgeId: null,
    });
    get().persist();
  },

  redo: () => {
    const { past, future, pages, activePageId } = get();
    if (future.length === 0) return;
    const next = future[0];
    set({
      pages: next.pages,
      activePageId: next.activePageId,
      past: [...past, { pages: clonePages(pages), activePageId }].slice(-MAX_HISTORY),
      future: future.slice(1),
      selectedNodeId: null,
      selectedEdgeId: null,
    });
    get().persist();
  },

  setActivePage: (pageId) => {
    set({
      activePageId: pageId,
      activeView: "canvas",
      selectedNodeId: null,
      selectedEdgeId: null,
    });
  },

  addPage: (name, folderId = null) => {
    get().pushHistory();
    get().createFile(name, folderId);
  },

  renamePage: (pageId, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const { vaults, activeVaultId, folders, files, pages } = get();
    const vault = vaults.find((v) => v.id === activeVaultId);
    const existing = files.find((f) => f.id === pageId);
    if (!existing) return;

    const folder = existing.folderId
      ? folders.find((f) => f.id === existing.folderId)
      : undefined;
    const oldPath = existing.path;
    const newPath = uniqueFilePath(trimmed, folder?.path, files, pageId);
    const updated: VaultFile = {
      ...existing,
      name: trimmed,
      path: newPath,
      updatedAt: new Date().toISOString(),
    };
    const nextFiles = files.map((f) => (f.id === pageId ? updated : f));
    const nextPages = pages.map((p) => (p.id === pageId ? { ...p, name: trimmed } : p));

    set({ files: nextFiles, pages: nextPages });
    if (vault) {
      void persistVaultFileMove(vault, oldPath, newPath, updated, folders, nextFiles).catch(
        () => {}
      );
    }
  },

  deletePage: (pageId) => {
    const { vaults, activeVaultId, folders, files, pages, activePageId } = get();
    const target = files.find((f) => f.id === pageId);
    const nextPages = pages.filter((p) => p.id !== pageId);
    const nextFiles = files.filter((f) => f.id !== pageId);
    const nextActive =
      activePageId === pageId ? (nextPages[0]?.id ?? "") : activePageId;

    set({
      pages: nextPages,
      files: nextFiles,
      activePageId: nextActive,
      selectedNodeId: null,
      selectedEdgeId: null,
    });

    const vault = vaults.find((v) => v.id === activeVaultId);
    if (vault && target) {
      void persistVaultFileDelete(vault, target.path, folders, nextFiles).catch(() => {});
    }
  },

  onNodesChange: (changes) => {
    if (!get().activePageId) return;
    const removes = changes.getByType("remove");
    if (removes.length > 0) get().pushHistory();

    set((s) => ({
      pages: updateActivePage(s.pages, s.activePageId, (page) => ({
        ...page,
        nodes: changes.applyTo(page.nodes),
      })),
    }));

    const hasDropOrRemove =
      removes.length > 0 ||
      changes.getByType("position").some((c) => !c.dragging);
    if (hasDropOrRemove) {
      get().persist();
    }
  },

  onEdgesChange: (changes) => {
    if (!get().activePageId) return;
    const removes = changes.getByType("remove");
    if (removes.length > 0) get().pushHistory();
    set((s) => ({
      pages: updateActivePage(s.pages, s.activePageId, (page) => ({
        ...page,
        edges: changes.applyTo(page.edges),
      })),
    }));
    if (removes.length > 0) {
      get().persist();
    }
  },

  onConnect: (connection) => {
    if (!connection.source || !connection.target || !get().activePageId) return;
    get().pushHistory();
    const { defaultRelation, defaultRouteStyle } = get();
    const newEdge: LldEdge = {
      id: makeId("edge"),
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.sourceHandle ?? undefined,
      targetHandle: connection.targetHandle ?? undefined,
      type: "uml",
      data: {
        relation: defaultRelation,
        routeStyle: defaultRouteStyle,
        label: "",
        sourceCardinality: defaultRelation === "er" ? "1" : "",
        targetCardinality: defaultRelation === "er" ? "0..*" : "",
      },
    };
    set((s) => ({
      pages: updateActivePage(s.pages, s.activePageId, (page) => ({
        ...page,
        edges: addEdge(newEdge, page.edges) as LldEdge[],
      })),
      selectedEdgeId: newEdge.id,
      selectedNodeId: null,
    }));
    get().persist();
  },

  setSelection: (nodeId, edgeId) => {
    set({ selectedNodeId: nodeId, selectedEdgeId: edgeId });
  },

  addNode: (kind, position) => {
    if (!get().activePageId) {
      get().createFile("Untitled Diagram", null);
    }
    get().pushHistory();
    const node = createDefaultNode(kind, position);
    set((s) => ({
      pages: updateActivePage(s.pages, s.activePageId, (page) => ({
        ...page,
        nodes: [...page.nodes, node],
      })),
      selectedNodeId: node.id,
      selectedEdgeId: null,
    }));
    get().persist();
    return node;
  },

  updateNodeData: (nodeId, patch) => {
    if (!get().activePageId) return;
    set((s) => ({
      pages: updateActivePage(s.pages, s.activePageId, (page) => ({
        ...page,
        nodes: page.nodes.map((n) =>
          n.id === nodeId ? { ...n, data: { ...n.data, ...patch } } : n
        ),
      })),
    }));
    get().persist();
  },

  updateEdgeData: (edgeId, patch) => {
    if (!get().activePageId) return;
    set((s) => ({
      pages: updateActivePage(s.pages, s.activePageId, (page) => ({
        ...page,
        edges: page.edges.map((e) =>
          e.id === edgeId
            ? {
                ...e,
                data: {
                  relation: e.data?.relation ?? "association",
                  routeStyle: e.data?.routeStyle ?? "smoothstep",
                  ...e.data,
                  ...patch,
                },
              }
            : e
        ),
      })),
    }));
    get().persist();
  },

  reverseEdge: (edgeId) => {
    if (!get().activePageId) return;
    get().pushHistory();
    set((s) => ({
      pages: updateActivePage(s.pages, s.activePageId, (page) => ({
        ...page,
        edges: page.edges.map((e) =>
          e.id === edgeId
            ? {
                ...e,
                source: e.target,
                target: e.source,
                sourceHandle: e.targetHandle,
                targetHandle: e.sourceHandle,
                data: {
                  relation: e.data?.relation ?? "association",
                  routeStyle: e.data?.routeStyle ?? "smoothstep",
                  ...e.data,
                  sourceCardinality: e.data?.targetCardinality,
                  targetCardinality: e.data?.sourceCardinality,
                },
              }
            : e
        ),
      })),
    }));
    get().persist();
  },

  toggleNodeLock: (nodeId) => {
    if (!get().activePageId) return;
    get().pushHistory();
    set((s) => ({
      pages: updateActivePage(s.pages, s.activePageId, (page) => ({
        ...page,
        nodes: page.nodes.map((n) => {
          if (n.id !== nodeId) return n;
          const nextLocked = !n.data.locked;
          return {
            ...n,
            draggable: !nextLocked,
            data: { ...n.data, locked: nextLocked },
          };
        }),
      })),
    }));
    get().persist();
  },

  duplicateSelectedNode: () => {
    const { pages, activePageId, selectedNodeId } = get();
    if (!selectedNodeId || !activePageId) return;
    const page = pages.find((p) => p.id === activePageId);
    const node = page?.nodes.find((n) => n.id === selectedNodeId);
    if (!node) return;
    get().pushHistory();
    const copy: LldNode = {
      ...(JSON.parse(JSON.stringify(node)) as LldNode),
      id: makeId(node.data.kind),
      selected: true,
      position: { x: node.position.x + 36, y: node.position.y + 36 },
      data: {
        ...(JSON.parse(JSON.stringify(node.data)) as LldNodeData),
        name: `${node.data.name}Copy`,
      },
    };
    set((s) => ({
      pages: updateActivePage(s.pages, s.activePageId, (p) => ({
        ...p,
        nodes: [...p.nodes.map((n) => ({ ...n, selected: false })), copy],
      })),
      selectedNodeId: copy.id,
      selectedEdgeId: null,
    }));
    get().persist();
  },

  copySelectedNode: () => {
    const { pages, activePageId, selectedNodeId } = get();
    if (!selectedNodeId || !activePageId) return;
    const page = pages.find((p) => p.id === activePageId);
    const node = page?.nodes.find((n) => n.id === selectedNodeId);
    if (!node) return;
    set({ clipboard: JSON.parse(JSON.stringify(node)) as LldNode });
  },

  pasteClipboardNode: () => {
    const { clipboard, activePageId } = get();
    if (!clipboard || !activePageId) return;
    get().pushHistory();
    const copy: LldNode = {
      ...(JSON.parse(JSON.stringify(clipboard)) as LldNode),
      id: makeId(clipboard.data.kind),
      selected: true,
      position: { x: clipboard.position.x + 48, y: clipboard.position.y + 48 },
    };
    set((s) => ({
      pages: updateActivePage(s.pages, s.activePageId, (p) => ({
        ...p,
        nodes: [...p.nodes.map((n) => ({ ...n, selected: false })), copy],
      })),
      selectedNodeId: copy.id,
      selectedEdgeId: null,
      clipboard: copy,
    }));
    get().persist();
  },

  deleteSelected: () => {
    const { selectedNodeId, selectedEdgeId, activePageId } = get();
    if ((!selectedNodeId && !selectedEdgeId) || !activePageId) return;
    get().pushHistory();
    set((s) => ({
      pages: updateActivePage(s.pages, s.activePageId, (page) => ({
        ...page,
        nodes: selectedNodeId
          ? page.nodes.filter((n) => n.id !== selectedNodeId)
          : page.nodes,
        edges: selectedNodeId
          ? page.edges.filter(
              (e) => e.source !== selectedNodeId && e.target !== selectedNodeId
            )
          : page.edges.filter((e) => e.id !== selectedEdgeId),
      })),
      selectedNodeId: null,
      selectedEdgeId: null,
    }));
    get().persist();
  },

  applyAutoLayout: (direction) => {
    if (!get().activePageId) return;
    get().pushHistory();
    set((s) => ({
      pages: updateActivePage(s.pages, s.activePageId, (page) => ({
        ...page,
        nodes: autoLayoutDiagram(page.nodes, page.edges, direction),
      })),
    }));
    get().persist();
  },

  loadTemplate: (templateId, mode = "new-page") => {
    const tpl = LLD_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    const clonedNodes = JSON.parse(JSON.stringify(tpl.nodes)) as LldNode[];
    const clonedEdges = JSON.parse(JSON.stringify(tpl.edges)) as LldEdge[];

    if (mode === "replace" && get().activePageId) {
      get().pushHistory();
      set((s) => ({
        pages: updateActivePage(s.pages, s.activePageId, (page) => ({
          ...page,
          name: tpl.name,
          nodes: clonedNodes,
          edges: clonedEdges,
        })),
        selectedNodeId: null,
        selectedEdgeId: null,
      }));
      get().persist();
      return;
    }

    const { vaults, activeVaultId, folders, files, pages } = get();
    const id = makeId("file");
    const path = uniqueFilePath(tpl.name, undefined, files);
    const newFile: VaultFile = {
      id,
      name: tpl.name,
      folderId: null,
      path,
      updatedAt: new Date().toISOString(),
      nodes: clonedNodes,
      edges: clonedEdges,
    };
    const nextFiles = [...files, newFile];
    set({
      files: nextFiles,
      pages: [...pages, pageFromFile(newFile)],
      activePageId: id,
      selectedNodeId: null,
      selectedEdgeId: null,
    });
    const vault = vaults.find((v) => v.id === activeVaultId);
    if (vault) {
      void persistVaultFileWrite(vault, newFile, folders, nextFiles).catch(() => {});
    }
  },

  importDocument: (doc) => {
    const { vaults, activeVaultId, folders, files, pages } = get();
    const vault = vaults.find((v) => v.id === activeVaultId);
    const importedFiles: VaultFile[] = [];
    const runningFiles = [...files];
    const now = new Date().toISOString();

    for (const p of doc.pages) {
      const id = makeId("file");
      const path = uniqueFilePath(p.name, undefined, runningFiles);
      const vf: VaultFile = {
        id,
        name: p.name,
        folderId: null,
        path,
        updatedAt: now,
        nodes: p.nodes,
        edges: p.edges,
      };
      importedFiles.push(vf);
      runningFiles.push(vf);
    }

    const nextPages = [...pages, ...importedFiles.map(pageFromFile)];
    set({
      files: runningFiles,
      pages: nextPages,
      activePageId: importedFiles[0]?.id ?? get().activePageId,
      selectedNodeId: null,
      selectedEdgeId: null,
    });
    if (vault) {
      for (const vf of importedFiles) {
        void persistVaultFileWrite(vault, vf, folders, runningFiles).catch(() => {});
      }
    }
  },

  clearActivePage: () => {
    if (!get().activePageId) return;
    get().pushHistory();
    set((s) => ({
      pages: updateActivePage(s.pages, s.activePageId, (page) => ({
        ...page,
        nodes: [],
        edges: [],
      })),
      selectedNodeId: null,
      selectedEdgeId: null,
    }));
    get().persist();
  },

  toggleSnapToGrid: () => set((s) => ({ snapToGrid: !s.snapToGrid })),
  setGridVariant: (gridVariant) => set({ gridVariant }),
  toggleMinimap: () => set((s) => ({ showMinimap: !s.showMinimap })),
  setDefaultRelation: (defaultRelation) => set({ defaultRelation }),
  setDefaultRouteStyle: (defaultRouteStyle) => set({ defaultRouteStyle }),
  setLeftOpen: (leftOpen) => set({ leftOpen }),
  setRightOpen: (rightOpen) => set({ rightOpen }),
  setCodeDrawerOpen: (codeDrawerOpen) => set({ codeDrawerOpen }),
  setCommandOpen: (commandOpen) => set({ commandOpen }),
  setImportOpen: (importOpen) => set({ importOpen }),
  requestFocusNode: (nodeId) =>
    set({
      selectedNodeId: nodeId,
      selectedEdgeId: null,
      focusNodeRequest: { nodeId, nonce: Date.now() },
    }),
}));
