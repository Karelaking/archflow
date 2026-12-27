"use client";

import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  Controls,
  MiniMap,
  Panel,
  ReactFlow,
  useReactFlow,
  type OnSelectionChangeParams,
} from "@xyflow/react";
import { Grid3X3, LayoutTemplate, Map as MapIcon, Plus } from "lucide-react";
import { useCallback, useEffect, useRef, type DragEvent } from "react";
import { edgeTypes } from "@/src/components/edges/edgeTypes";
import { UmlMarkerDefs } from "@/src/components/edges/UmlEdge";
import { nodeTypes } from "@/src/components/nodes/nodeTypes";
import { useDiagramStore } from "@/src/store/useDiagramStore";
import {
  ACCENT_META,
  type AccentColor,
  type GridVariant,
  type LldEdge,
  type LldNode,
  type LldNodeKind,
} from "@/src/types/lld";

interface CanvasWorkspaceProps {
  canvasContainerRef: React.RefObject<HTMLDivElement | null>;
}

const GRID_OPTIONS: Array<{ id: GridVariant; label: string }> = [
  { id: "dots", label: "Dots" },
  { id: "lines", label: "Lines" },
  { id: "cross", label: "Cross" },
  { id: "none", label: "Blank" },
];

export function CanvasWorkspace({ canvasContainerRef }: CanvasWorkspaceProps) {
  const { screenToFlowPosition, fitView, setCenter, getNode } = useReactFlow<LldNode, LldEdge>();
  const lastFocusNonce = useRef<number>(0);

  const pages = useDiagramStore((s) => s.pages);
  const activePageId = useDiagramStore((s) => s.activePageId);
  const onNodesChange = useDiagramStore((s) => s.onNodesChange);
  const onEdgesChange = useDiagramStore((s) => s.onEdgesChange);
  const onConnect = useDiagramStore((s) => s.onConnect);
  const addNode = useDiagramStore((s) => s.addNode);
  const setSelection = useDiagramStore((s) => s.setSelection);
  const pushHistory = useDiagramStore((s) => s.pushHistory);
  const snapToGrid = useDiagramStore((s) => s.snapToGrid);
  const gridVariant = useDiagramStore((s) => s.gridVariant);
  const setGridVariant = useDiagramStore((s) => s.setGridVariant);
  const showMinimap = useDiagramStore((s) => s.showMinimap);
  const toggleMinimap = useDiagramStore((s) => s.toggleMinimap);
  const focusNodeRequest = useDiagramStore((s) => s.focusNodeRequest);
  const loadTemplate = useDiagramStore((s) => s.loadTemplate);

  const activePage = pages.find((p) => p.id === activePageId) ?? pages[0];
  const nodes = activePage.nodes;
  const edges = activePage.edges;

  // Center viewport when a diagnostic or command requests node focus
  useEffect(() => {
    if (!focusNodeRequest || focusNodeRequest.nonce === lastFocusNonce.current) return;
    lastFocusNonce.current = focusNodeRequest.nonce;
    const target = getNode(focusNodeRequest.nodeId);
    if (!target) return;
    const cx = target.position.x + (target.measured?.width ?? 220) / 2;
    const cy = target.position.y + (target.measured?.height ?? 120) / 2;
    setCenter(cx, cy, { zoom: 1.05, duration: 350 });
  }, [focusNodeRequest, getNode, setCenter]);

  // Fit view softly when switching pages with content
  const prevPageIdRef = useRef(activePageId);
  useEffect(() => {
    if (prevPageIdRef.current !== activePageId) {
      prevPageIdRef.current = activePageId;
      const timer = window.setTimeout(() => {
        fitView({ padding: 0.16, duration: 240 });
      }, 40);
      return () => window.clearTimeout(timer);
    }
  }, [activePageId, fitView]);

  const onDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const kind = event.dataTransfer.getData("application/archflow-node") as LldNodeKind;
      if (!kind) return;
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      addNode(kind, {
        x: Math.round(position.x / 16) * 16,
        y: Math.round(position.y / 16) * 16,
      });
    },
    [addNode, screenToFlowPosition]
  );

  const handleSelectionChange = useCallback(
    ({ nodes: selNodes, edges: selEdges }: OnSelectionChangeParams<LldNode, LldEdge>) => {
      setSelection(selNodes[0]?.id ?? null, selEdges[0]?.id ?? null);
    },
    [setSelection]
  );

  const handleNodeDragStart = useCallback(() => {
    pushHistory();
  }, [pushHistory]);

  const bgVariant =
    gridVariant === "lines"
      ? BackgroundVariant.Lines
      : gridVariant === "cross"
        ? BackgroundVariant.Cross
        : BackgroundVariant.Dots;

  return (
    <div
      ref={canvasContainerRef}
      className="relative h-full w-full flex-1 bg-background"
    >
      <UmlMarkerDefs />

      <ReactFlow<LldNode, LldEdge>
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onSelectionChange={handleSelectionChange}
        onNodeDragStart={handleNodeDragStart}
        connectionMode={ConnectionMode.Loose}
        snapToGrid={snapToGrid}
        snapGrid={[16, 16]}
        fitView
        fitViewOptions={{ padding: 0.16, maxZoom: 1 }}
        minZoom={0.15}
        maxZoom={2.5}
        deleteKeyCode={["Backspace", "Delete"]}
        proOptions={{ hideAttribution: true }}
        className="archflow-canvas"
      >
        {gridVariant !== "none" ? (
          <Background
            variant={bgVariant}
            gap={gridVariant === "dots" ? 20 : 24}
            size={gridVariant === "dots" ? 1.3 : 1}
            color="var(--grid)"
          />
        ) : null}

        <Controls
          position="bottom-left"
          showInteractive={false}
          className="af-flow-controls"
        />

        {showMinimap ? (
          <MiniMap
            position="bottom-right"
            pannable
            zoomable
            className="af-flow-minimap"
            nodeColor={(n) => {
              const accent = (n as LldNode).data?.accent as AccentColor | undefined;
              return (accent && ACCENT_META[accent]?.hex) || "#6366f1";
            }}
            maskColor="var(--minimap-mask)"
          />
        ) : null}

        {/* Floating bottom-center grid & minimap strip */}
        <Panel position="bottom-center" className="mb-3">
          <div className="flex items-center gap-1 rounded-lg border border-border bg-surface/95 p-1 shadow-sm backdrop-blur">
            <Grid3X3 className="ml-1.5 mr-0.5 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            {GRID_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setGridVariant(opt.id)}
                className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                  gridVariant === opt.id
                    ? "bg-primary-soft text-primary"
                    : "text-foreground-secondary hover:bg-accent hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
            <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />
            <button
              type="button"
              onClick={toggleMinimap}
              title="Toggle minimap"
              aria-pressed={showMinimap}
              className={`flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                showMinimap
                  ? "bg-primary-soft text-primary"
                  : "text-foreground-secondary hover:bg-accent hover:text-foreground"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Map
            </button>
          </div>
        </Panel>

        {/* Empty canvas starter */}
        {nodes.length === 0 ? (
          <Panel position="top-center" className="mt-24">
            <div className="flex max-w-md flex-col items-center rounded-xl border border-border bg-surface/95 p-6 text-center shadow-lg backdrop-blur">
              <h2 className="text-sm font-semibold text-foreground">
                Start your Low-Level Design
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-foreground-secondary">
                Drag any UML class, interface, enum, or DB table from the left
                palette onto the infinite canvas, or load a starter template.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => addNode("class", { x: 240, y: 160 })}
                  className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Class
                </button>
                <button
                  type="button"
                  onClick={() => loadTemplate("parking-lot", "replace")}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
                >
                  <LayoutTemplate className="h-3.5 w-3.5" />
                  Parking Lot LLD
                </button>
                <button
                  type="button"
                  onClick={() => loadTemplate("ecommerce-er", "replace")}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
                >
                  <LayoutTemplate className="h-3.5 w-3.5" />
                  ER Schema
                </button>
              </div>
            </div>
          </Panel>
        ) : null}
      </ReactFlow>
    </div>
  );
}
