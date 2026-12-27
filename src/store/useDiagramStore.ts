"use client";

import {
  addEdge,
  type Connection,
  type EdgeChangeset,
  type NodeChangeset,
} from "@xyflow/react";
import { create } from "zustand";
import { autoLayoutDiagram, type LayoutDirection } from "@/src/lib/layout";
import { createDefaultNode, makeId, normalizeNodeType } from "@/src/lib/nodeFactory";
import { LLD_TEMPLATES } from "@/src/lib/templates";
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

const STORAGE_KEY = "archflow:workspace:v1";
const MAX_HISTORY = 50;

function clonePages(pages: DiagramPage[]): DiagramPage[] {
  return JSON.parse(JSON.stringify(pages)) as DiagramPage[];
}

function createInitialPages(): DiagramPage[] {
  const parking = LLD_TEMPLATES[0];
  const er = LLD_TEMPLATES[2];
  return [
    {
      id: "page_parking",
      name: "Parking Lot LLD",
      nodes: JSON.parse(JSON.stringify(parking.nodes)) as LldNode[],
      edges: JSON.parse(JSON.stringify(parking.edges)) as LldEdge[],
    },
    {
      id: "page_er",
      name: "E-Commerce Schema",
      nodes: JSON.parse(JSON.stringify(er.nodes)) as LldNode[],
      edges: JSON.parse(JSON.stringify(er.edges)) as LldEdge[],
    },
  ];
}

interface Snapshot {
  pages: DiagramPage[];
  activePageId: string;
}

interface DiagramStore {
  hydrated: boolean;
  pages: DiagramPage[];
  activePageId: string;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  clipboard: LldNode | null;
  past: Snapshot[];
  future: Snapshot[];

  // UI preferences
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

  // Page management
  setActivePage: (pageId: string) => void;
  addPage: (name?: string) => void;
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

const defaultPages = createInitialPages();

function updateActivePage(
  pages: DiagramPage[],
  activePageId: string,
  updater: (page: DiagramPage) => DiagramPage
): DiagramPage[] {
  return pages.map((p) => (p.id === activePageId ? updater(p) : p));
}

export const useDiagramStore = create<DiagramStore>((set, get) => ({
  hydrated: false,
  pages: defaultPages,
  activePageId: defaultPages[0].id,
  selectedNodeId: null,
  selectedEdgeId: null,
  clipboard: null,
  past: [],
  future: [],

  snapToGrid: true,
  gridVariant: "dots",
  showMinimap: true,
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
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ArchFlowDocument>;
        if (Array.isArray(parsed.pages) && parsed.pages.length > 0) {
          const validActive =
            typeof parsed.activePageId === "string" &&
            parsed.pages.some((p) => p.id === parsed.activePageId)
              ? parsed.activePageId
              : parsed.pages[0].id;
          set({
            pages: parsed.pages.map((p) => ({
              ...p,
              nodes: p.nodes.map(normalizeNodeType),
            })),
            activePageId: validActive,
            hydrated: true,
          });
          return;
        }
      }
    } catch {
      // Ignore malformed storage data and fall back to defaults
    }
    set({ hydrated: true });
  },

  persist: () => {
    if (typeof window === "undefined") return;
    try {
      const { pages, activePageId } = get();
      const payload: ArchFlowDocument = {
        schemaVersion: 1,
        app: "ArchFlow",
        updatedAt: new Date().toISOString(),
        activePageId,
        pages,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Storage quota exceeded or blocked
    }
  },

  pushHistory: () => {
    const { pages, activePageId, past } = get();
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
    set({ activePageId: pageId, selectedNodeId: null, selectedEdgeId: null });
    get().persist();
  },

  addPage: (name) => {
    get().pushHistory();
    const id = makeId("page");
    const count = get().pages.length + 1;
    const newPage: DiagramPage = {
      id,
      name: name?.trim() || `Diagram ${count}`,
      nodes: [],
      edges: [],
    };
    set((s) => ({
      pages: [...s.pages, newPage],
      activePageId: id,
      selectedNodeId: null,
      selectedEdgeId: null,
    }));
    get().persist();
  },

  renamePage: (pageId, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    get().pushHistory();
    set((s) => ({
      pages: s.pages.map((p) => (p.id === pageId ? { ...p, name: trimmed } : p)),
    }));
    get().persist();
  },

  deletePage: (pageId) => {
    const { pages, activePageId } = get();
    if (pages.length <= 1) return;
    get().pushHistory();
    const remaining = pages.filter((p) => p.id !== pageId);
    const nextActive = activePageId === pageId ? remaining[0].id : activePageId;
    set({
      pages: remaining,
      activePageId: nextActive,
      selectedNodeId: null,
      selectedEdgeId: null,
    });
    get().persist();
  },

  onNodesChange: (changes) => {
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
    if (!connection.source || !connection.target) return;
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
    if (!selectedNodeId) return;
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
    if (!selectedNodeId) return;
    const page = pages.find((p) => p.id === activePageId);
    const node = page?.nodes.find((n) => n.id === selectedNodeId);
    if (!node) return;
    set({ clipboard: JSON.parse(JSON.stringify(node)) as LldNode });
  },

  pasteClipboardNode: () => {
    const { clipboard } = get();
    if (!clipboard) return;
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
    const { selectedNodeId, selectedEdgeId } = get();
    if (!selectedNodeId && !selectedEdgeId) return;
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
    get().pushHistory();
    const clonedNodes = JSON.parse(JSON.stringify(tpl.nodes)) as LldNode[];
    const clonedEdges = JSON.parse(JSON.stringify(tpl.edges)) as LldEdge[];

    if (mode === "replace") {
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
    } else {
      const id = makeId("page");
      const newPage: DiagramPage = {
        id,
        name: tpl.name,
        nodes: clonedNodes,
        edges: clonedEdges,
      };
      set((s) => ({
        pages: [...s.pages, newPage],
        activePageId: id,
        selectedNodeId: null,
        selectedEdgeId: null,
      }));
    }
    get().persist();
  },

  importDocument: (doc) => {
    get().pushHistory();
    set({
      pages: doc.pages.map((p) => ({
        ...p,
        nodes: p.nodes.map(normalizeNodeType),
      })),
      activePageId: doc.activePageId,
      selectedNodeId: null,
      selectedEdgeId: null,
    });
    get().persist();
  },

  clearActivePage: () => {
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
