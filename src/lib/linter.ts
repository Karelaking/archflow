import type { LldDiagnostic, LldEdge, LldNode } from "@/src/types/lld";

export function lintDiagram(nodes: LldNode[], edges: LldEdge[]): LldDiagnostic[] {
  const diagnostics: LldDiagnostic[] = [];
  const nameCounts = new Map<string, string[]>();

  for (const node of nodes) {
    const trimmed = node.data.name.trim();
    if (!trimmed) {
      diagnostics.push({
        id: `empty-name-${node.id}`,
        severity: "error",
        code: "UNNAMED_NODE",
        message: `A ${node.data.kind} node has no name.`,
        nodeId: node.id,
      });
    } else if (node.data.kind !== "note" && node.data.kind !== "frame") {
      const key = `${node.data.kind}:${trimmed.toLowerCase()}`;
      const list = nameCounts.get(key) ?? [];
      list.push(node.id);
      nameCounts.set(key, list);
    }

    if (node.data.kind === "interface" && (node.data.methods?.length ?? 0) === 0) {
      diagnostics.push({
        id: `empty-iface-${node.id}`,
        severity: "warning",
        code: "EMPTY_INTERFACE",
        message: `Interface "${trimmed || node.id}" defines no methods.`,
        nodeId: node.id,
      });
    }

    if (node.data.kind === "enum" && (node.data.values?.length ?? 0) === 0) {
      diagnostics.push({
        id: `empty-enum-${node.id}`,
        severity: "warning",
        code: "EMPTY_ENUM",
        message: `Enum "${trimmed || node.id}" has no values.`,
        nodeId: node.id,
      });
    }

    if (node.data.kind === "table") {
      const cols = node.data.columns ?? [];
      if (cols.length === 0) {
        diagnostics.push({
          id: `empty-table-${node.id}`,
          severity: "warning",
          code: "EMPTY_TABLE",
          message: `Table "${trimmed || node.id}" has no columns.`,
          nodeId: node.id,
        });
      } else if (!cols.some((c) => c.isPrimary)) {
        diagnostics.push({
          id: `no-pk-${node.id}`,
          severity: "warning",
          code: "MISSING_PRIMARY_KEY",
          message: `Table "${trimmed || node.id}" has no primary key (PK).`,
          nodeId: node.id,
        });
      }
    }
  }

  for (const [key, ids] of nameCounts) {
    if (ids.length > 1) {
      const [kind, name] = key.split(":");
      diagnostics.push({
        id: `dup-${key}`,
        severity: "error",
        code: "DUPLICATE_NAME",
        message: `Duplicate ${kind} name "${name}" appears ${ids.length} times.`,
        nodeId: ids[0],
      });
    }
  }

  // Detect circular inheritance / implementation
  const inheritAdj = new Map<string, string[]>();
  const connected = new Set<string>();
  for (const edge of edges) {
    connected.add(edge.source);
    connected.add(edge.target);
    if (edge.data?.relation === "inheritance" || edge.data?.relation === "implementation") {
      const list = inheritAdj.get(edge.source) ?? [];
      list.push(edge.target);
      inheritAdj.set(edge.source, list);
    }
  }

  const state = new Map<string, 1 | 2>();
  const cycleReported = new Set<string>();
  const visit = (id: string) => {
    state.set(id, 1);
    for (const next of inheritAdj.get(id) ?? []) {
      const s = state.get(next);
      if (s === 1 && !cycleReported.has(next)) {
        cycleReported.add(next);
        const node = nodes.find((n) => n.id === next);
        diagnostics.push({
          id: `cycle-${next}`,
          severity: "error",
          code: "CIRCULAR_INHERITANCE",
          message: `Circular inheritance detected involving "${node?.data.name ?? next}".`,
          nodeId: next,
        });
      } else if (!s) {
        visit(next);
      }
    }
    state.set(id, 2);
  };

  for (const id of inheritAdj.keys()) {
    if (!state.get(id)) visit(id);
  }

  // Info: isolated class/table nodes when diagram has >= 2 connectable nodes
  const connectable = nodes.filter(
    (n) => n.data.kind !== "note" && n.data.kind !== "frame"
  );
  if (connectable.length >= 2) {
    for (const node of connectable) {
      if (!connected.has(node.id)) {
        diagnostics.push({
          id: `orphan-${node.id}`,
          severity: "info",
          code: "ISOLATED_NODE",
          message: `"${node.data.name || node.id}" has no relationships yet.`,
          nodeId: node.id,
        });
      }
    }
  }

  return diagnostics;
}
