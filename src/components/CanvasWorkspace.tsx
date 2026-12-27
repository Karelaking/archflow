"use client";

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  FilterHorizontalIcon,
  FolderIcon,
  GridDashboard02Icon,
  LayerThreeIcon,
  LayoutGridStackDownIcon,
  MapIcon,
  PlusIcon,
} from "@pikaicons/core-free";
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
import { useCallback, useEffect, useMemo, useRef, type DragEvent } from "react";
import { AppIcon } from "@/components/icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { edgeTypes } from "@/src/components/edges/edgeTypes";
import { UmlMarkerDefs } from "@/src/components/edges/UmlEdge";
import { nodeTypes } from "@/src/components/nodes/nodeTypes";
import { lintDiagram } from "@/src/lib/linter";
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
  const leftOpen = useDiagramStore((s) => s.leftOpen);
  const setLeftOpen = useDiagramStore((s) => s.setLeftOpen);
  const rightOpen = useDiagramStore((s) => s.rightOpen);
  const setRightOpen = useDiagramStore((s) => s.setRightOpen);
  const pastCount = useDiagramStore((s) => s.past.length);
  const futureCount = useDiagramStore((s) => s.future.length);
  const undo = useDiagramStore((s) => s.undo);
  const redo = useDiagramStore((s) => s.redo);
  const focusNodeRequest = useDiagramStore((s) => s.focusNodeRequest);
  const loadTemplate = useDiagramStore((s) => s.loadTemplate);
  const createFile = useDiagramStore((s) => s.createFile);
  const createFolder = useDiagramStore((s) => s.createFolder);
  const setVaultExplorerOpen = useDiagramStore((s) => s.setVaultExplorerOpen);

  const activePage = pages.find((p) => p.id === activePageId) ?? null;
  const nodes = activePage?.nodes ?? [];
  const edges = activePage?.edges ?? [];

  const issueCount = useMemo(
    () =>
      activePage
        ? lintDiagram(activePage.nodes, activePage.edges).filter(
            (d) => d.severity === "error" || d.severity === "warning"
          ).length
        : 0,
    [activePage]
  );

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

  // Fit view softly when switching files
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

  if (!activePage) {
    return (
      <div
        ref={canvasContainerRef}
        className="flex h-full w-full flex-1 flex-col items-center justify-center bg-canvas p-6 text-center"
      >
        <div className="flex max-w-sm flex-col items-center gap-3 rounded-2xl border border-border bg-card p-8">
          <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground">
            <AppIcon icon={FolderIcon} size={20} />
          </div>
          <h2 className="font-heading text-lg font-semibold text-foreground">
            No file open
          </h2>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Create a diagram file directly in the vault root or organize designs inside folders.
          </p>
          <div className="mt-1 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => createFile("Untitled Diagram", null)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              <AppIcon icon={PlusIcon} size={14} />
              New file
            </button>
            <button
              type="button"
              onClick={() => {
                createFolder("System Designs", null);
                setVaultExplorerOpen(true);
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent"
            >
              <AppIcon icon={FolderIcon} size={14} className="text-muted-foreground" />
              New folder
            </button>
          </div>
        </div>
      </div>
    );
  }

  const bgVariant =
    gridVariant === "lines"
      ? BackgroundVariant.Lines
      : gridVariant === "cross"
        ? BackgroundVariant.Cross
        : BackgroundVariant.Dots;

  return (
    <div
      ref={canvasContainerRef}
      className="relative h-full w-full flex-1 bg-canvas"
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
            size={gridVariant === "dots" ? 1.2 : 1}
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
              return (accent && ACCENT_META[accent]?.hex) || "var(--pill-purple-fg)";
            }}
            maskColor="var(--minimap-mask)"
          />
        ) : null}

        {/* Slim centered floating pill dock */}
        <Panel position="bottom-center" className="mb-3">
          <div
            role="toolbar"
            aria-label="Canvas quick tools"
            className="macos-glass flex items-center gap-0.5 rounded-full p-1"
          >
            <button
              type="button"
              onClick={() => setLeftOpen(!leftOpen)}
              aria-pressed={leftOpen}
              className={`inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-colors ${
                leftOpen
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground hover:bg-accent"
              }`}
            >
              <AppIcon icon={LayerThreeIcon} size={13} />
              <span>Elements</span>
            </button>

            <button
              type="button"
              onClick={() => setRightOpen(!rightOpen)}
              aria-pressed={rightOpen}
              className={`inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-colors ${
                rightOpen
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground hover:bg-accent"
              }`}
            >
              <AppIcon icon={FilterHorizontalIcon} size={13} />
              <span>Inspector</span>
              {issueCount > 0 ? (
                <span
                  className={`rounded-full px-1.5 font-mono text-[11px] tabular-nums ${
                    rightOpen
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-warning/15 text-warning"
                  }`}
                >
                  {issueCount}
                </span>
              ) : null}
            </button>

            <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />

            <button
              type="button"
              onClick={undo}
              disabled={pastCount === 0}
              aria-label="Undo"
              title="Undo (Ctrl/Cmd+Z)"
              className="inline-flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
            >
              <AppIcon icon={ArrowLeftIcon} size={13} />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={futureCount === 0}
              aria-label="Redo"
              title="Redo (Ctrl/Cmd+Shift+Z)"
              className="inline-flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
            >
              <AppIcon icon={ArrowRightIcon} size={13} />
            </button>

            <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    aria-label="Canvas grid style"
                    title="Grid style"
                    className="inline-flex h-7 items-center gap-1 rounded-full px-2 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  />
                }
              >
                <AppIcon icon={GridDashboard02Icon} size={13} />
                <span className="hidden capitalize sm:inline">{gridVariant}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="center" className="min-w-32">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Grid</DropdownMenuLabel>
                  <DropdownMenuRadioGroup
                    value={gridVariant}
                    onValueChange={(v) => setGridVariant(v as GridVariant)}
                  >
                    {GRID_OPTIONS.map((opt) => (
                      <DropdownMenuRadioItem key={opt.id} value={opt.id}>
                        {opt.label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <button
              type="button"
              onClick={toggleMinimap}
              aria-pressed={showMinimap}
              aria-label="Toggle minimap"
              title="Toggle minimap"
              className={`inline-flex size-7 items-center justify-center rounded-full transition-colors ${
                showMinimap
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <AppIcon icon={MapIcon} size={13} />
            </button>
          </div>
        </Panel>

        {/* Empty canvas starter */}
        {nodes.length === 0 ? (
          <Panel position="top-center" className="mt-20">
            <div className="flex max-w-md flex-col items-center rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
              <h2 className="font-heading text-base font-semibold text-foreground">
                Start your Low-Level Design
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Open Elements to drag UML classes, interfaces, enums, or database tables
                onto the canvas, or load a starter template.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => addNode("class", { x: 240, y: 160 })}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  <AppIcon icon={PlusIcon} size={13} />
                  Add class
                </button>
                <button
                  type="button"
                  onClick={() => loadTemplate("parking-lot", "replace")}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                >
                  <AppIcon icon={LayoutGridStackDownIcon} size={13} className="text-muted-foreground" />
                  Parking Lot LLD
                </button>
                <button
                  type="button"
                  onClick={() => loadTemplate("ecommerce-er", "replace")}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                >
                  <AppIcon icon={LayoutGridStackDownIcon} size={13} className="text-muted-foreground" />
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
