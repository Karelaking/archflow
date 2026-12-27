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
    label: "Purple",
    hex: "var(--pill-purple-fg)",
    softBg: "var(--pill-purple-bg)",
    border: "color-mix(in oklab, var(--pill-purple-fg) 38%, transparent)",
  },
  sky: {
    label: "Blue",
    hex: "var(--pill-blue-fg)",
    softBg: "var(--pill-blue-bg)",
    border: "color-mix(in oklab, var(--pill-blue-fg) 38%, transparent)",
  },
  emerald: {
    label: "Green",
    hex: "var(--pill-green-fg)",
    softBg: "var(--pill-green-bg)",
    border: "color-mix(in oklab, var(--pill-green-fg) 38%, transparent)",
  },
  amber: {
    label: "Yellow",
    hex: "var(--pill-yellow-fg)",
    softBg: "var(--pill-yellow-bg)",
    border: "color-mix(in oklab, var(--pill-yellow-fg) 38%, transparent)",
  },
  rose: {
    label: "Red",
    hex: "var(--pill-red-fg)",
    softBg: "var(--pill-red-bg)",
    border: "color-mix(in oklab, var(--pill-red-fg) 38%, transparent)",
  },
  violet: {
    label: "Pink",
    hex: "var(--pill-pink-fg)",
    softBg: "var(--pill-pink-bg)",
    border: "color-mix(in oklab, var(--pill-pink-fg) 38%, transparent)",
  },
  cyan: {
    label: "Orange",
    hex: "var(--pill-orange-fg)",
    softBg: "var(--pill-orange-bg)",
    border: "color-mix(in oklab, var(--pill-orange-fg) 38%, transparent)",
  },
  slate: {
    label: "Gray",
    hex: "var(--pill-gray-fg)",
    softBg: "var(--pill-gray-bg)",
    border: "color-mix(in oklab, var(--pill-gray-fg) 38%, transparent)",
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
