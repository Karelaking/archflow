import type { Edge, Node } from "@xyflow/react";

export type LldNodeKind =
  | "class"
  | "abstract"
  | "interface"
  | "enum"
  | "table"
  | "service"
  | "actor"
  | "state"
  | "note"
  | "frame";

export type Visibility = "+" | "-" | "#" | "~";

export interface ClassField {
  id: string;
  visibility: Visibility;
  name: string;
  type: string;
  isStatic?: boolean;
  isReadonly?: boolean;
}

export interface ClassMethod {
  id: string;
  visibility: Visibility;
  name: string;
  params: string;
  returnType: string;
  isStatic?: boolean;
  isAbstract?: boolean;
}

export interface TableColumn {
  id: string;
  name: string;
  type: string;
  isPrimary?: boolean;
  isForeign?: boolean;
  isUnique?: boolean;
  isNullable?: boolean;
}

export type AccentColor =
  | "indigo"
  | "sky"
  | "emerald"
  | "amber"
  | "rose"
  | "violet"
  | "cyan"
  | "slate";

export interface LldNodeData extends Record<string, unknown> {
  kind: LldNodeKind;
  name: string;
  stereotype?: string;
  description?: string;
  accent: AccentColor;
  locked?: boolean;
  // UML class / interface / abstract
  fields?: ClassField[];
  methods?: ClassMethod[];
  // Enum
  values?: string[];
  // ER database table
  columns?: TableColumn[];
  // Note / Frame
  body?: string;
}

export type UmlRelationType =
  | "inheritance"
  | "implementation"
  | "association"
  | "dependency"
  | "aggregation"
  | "composition"
  | "er";

export type EdgeRouteStyle = "smoothstep" | "bezier" | "straight";

export interface UmlEdgeData extends Record<string, unknown> {
  relation: UmlRelationType;
  label?: string;
  sourceCardinality?: string;
  targetCardinality?: string;
  routeStyle: EdgeRouteStyle;
  animated?: boolean;
}

export type LldNode = Node<LldNodeData, string>;
export type LldEdge = Edge<UmlEdgeData, "uml">;

export type GridVariant = "dots" | "lines" | "cross" | "none";

export interface DiagramPage {
  id: string;
  name: string;
  nodes: LldNode[];
  edges: LldEdge[];
}

export interface ArchFlowDocument {
  schemaVersion: 1;
  app: "ArchFlow";
  updatedAt: string;
  activePageId: string;
  pages: DiagramPage[];
}

export type DiagnosticSeverity = "error" | "warning" | "info";

export interface LldDiagnostic {
  id: string;
  severity: DiagnosticSeverity;
  code: string;
  message: string;
  nodeId?: string;
}

export interface LldTemplate {
  id: string;
  name: string;
  category: "System LLD" | "Design Pattern" | "Starter";
  description: string;
  nodes: LldNode[];
  edges: LldEdge[];
}

export const ACCENT_META: Record<
  AccentColor,
  { label: string; hex: string; softBg: string; border: string }
> = {
  indigo: {
    label: "Indigo",
    hex: "#6366f1",
    softBg: "rgba(99, 102, 241, 0.14)",
    border: "rgba(99, 102, 241, 0.45)",
  },
  sky: {
    label: "Sky",
    hex: "#0ea5e9",
    softBg: "rgba(14, 165, 233, 0.14)",
    border: "rgba(14, 165, 233, 0.45)",
  },
  emerald: {
    label: "Emerald",
    hex: "#10b981",
    softBg: "rgba(16, 185, 129, 0.14)",
    border: "rgba(16, 185, 129, 0.45)",
  },
  amber: {
    label: "Amber",
    hex: "#f59e0b",
    softBg: "rgba(245, 158, 11, 0.14)",
    border: "rgba(245, 158, 11, 0.45)",
  },
  rose: {
    label: "Rose",
    hex: "#f43f5e",
    softBg: "rgba(244, 63, 94, 0.14)",
    border: "rgba(244, 63, 94, 0.45)",
  },
  violet: {
    label: "Violet",
    hex: "#8b5cf6",
    softBg: "rgba(139, 92, 246, 0.14)",
    border: "rgba(139, 92, 246, 0.45)",
  },
  cyan: {
    label: "Cyan",
    hex: "#06b6d4",
    softBg: "rgba(6, 182, 212, 0.14)",
    border: "rgba(6, 182, 212, 0.45)",
  },
  slate: {
    label: "Slate",
    hex: "#64748b",
    softBg: "rgba(100, 116, 139, 0.14)",
    border: "rgba(100, 116, 139, 0.45)",
  },
};

export const RELATION_META: Record<
  UmlRelationType,
  { label: string; short: string; dashed: boolean; description: string }
> = {
  inheritance: {
    label: "Inheritance",
    short: "extends",
    dashed: false,
    description: "Solid line, hollow triangle (is-a)",
  },
  implementation: {
    label: "Implementation",
    short: "implements",
    dashed: true,
    description: "Dashed line, hollow triangle",
  },
  association: {
    label: "Association",
    short: "uses",
    dashed: false,
    description: "Solid line, open arrow",
  },
  dependency: {
    label: "Dependency",
    short: "depends",
    dashed: true,
    description: "Dashed line, open arrow",
  },
  aggregation: {
    label: "Aggregation",
    short: "has",
    dashed: false,
    description: "Solid line, hollow diamond (shared)",
  },
  composition: {
    label: "Composition",
    short: "owns",
    dashed: false,
    description: "Solid line, filled diamond (exclusive)",
  },
  er: {
    label: "ER Relationship",
    short: "relates",
    dashed: false,
    description: "Entity cardinality link (1:1, 1:N, N:M)",
  },
};

export type CodeLanguage =
  | "typescript"
  | "java"
  | "python"
  | "go"
  | "cpp"
  | "sql"
  | "mermaid";

export const CODE_LANGUAGE_META: Record<
  CodeLanguage,
  { label: string; ext: string; mime: string }
> = {
  typescript: { label: "TypeScript", ext: "ts", mime: "text/typescript" },
  java: { label: "Java", ext: "java", mime: "text/x-java-source" },
  python: { label: "Python", ext: "py", mime: "text/x-python" },
  go: { label: "Go", ext: "go", mime: "text/x-go" },
  cpp: { label: "C++", ext: "hpp", mime: "text/x-c++" },
  sql: { label: "SQL DDL", ext: "sql", mime: "application/sql" },
  mermaid: { label: "Mermaid", ext: "mmd", mime: "text/plain" },
};
