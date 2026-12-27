import dagre from "@dagrejs/dagre";
import type { LldEdge, LldNode } from "@/src/types/lld";

export type LayoutDirection = "TB" | "LR";

function estimateNodeSize(node: LldNode): { width: number; height: number } {
  if (node.measured?.width && node.measured?.height) {
    return { width: node.measured.width, height: node.measured.height };
  }
  const { data } = node;
  if (data.kind === "table") {
    const rows = data.columns?.length ?? 3;
    return { width: 256, height: 52 + rows * 28 };
  }
  if (data.kind === "class" || data.kind === "abstract" || data.kind === "interface") {
    const fields = data.fields?.length ?? 0;
    const methods = data.methods?.length ?? 0;
    const rows = Math.max(1, fields) + Math.max(1, methods);
    return { width: 264, height: 64 + rows * 24 };
  }
  if (data.kind === "enum") {
    const vals = data.values?.length ?? 3;
    return { width: 220, height: 56 + vals * 22 };
  }
  if (data.kind === "note") {
    return { width: 220, height: 110 };
  }
  return { width: 210, height: 92 };
}

export function autoLayoutDiagram(
  nodes: LldNode[],
  edges: LldEdge[],
  direction: LayoutDirection = "TB"
): LldNode[] {
  const frames = nodes.filter((n) => n.data.kind === "frame");
  const layoutNodes = nodes.filter((n) => n.data.kind !== "frame");

  if (layoutNodes.length === 0) return nodes;

  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: direction,
    nodesep: direction === "TB" ? 56 : 48,
    ranksep: direction === "TB" ? 80 : 96,
    marginx: 40,
    marginy: 40,
  });

  const sizes = new Map<string, { width: number; height: number }>();
  for (const node of layoutNodes) {
    const size = estimateNodeSize(node);
    sizes.set(node.id, size);
    g.setNode(node.id, size);
  }

  const layoutIds = new Set(layoutNodes.map((n) => n.id));
  for (const edge of edges) {
    if (layoutIds.has(edge.source) && layoutIds.has(edge.target) && edge.source !== edge.target) {
      g.setEdge(edge.source, edge.target);
    }
  }

  dagre.layout(g);

  const repositioned = layoutNodes.map((node) => {
    const pos = g.node(node.id);
    const size = sizes.get(node.id) ?? { width: 240, height: 120 };
    return {
      ...node,
      position: {
        x: Math.round((pos.x - size.width / 2) / 16) * 16,
        y: Math.round((pos.y - size.height / 2) / 16) * 16,
      },
    };
  });

  return [...frames, ...repositioned];
}
