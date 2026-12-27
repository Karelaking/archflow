import type { LldNode, LldNodeKind } from "@/src/types/lld";

export function makeId(prefix = "id"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function reactFlowTypeForKind(kind: LldNodeKind): string {
  switch (kind) {
    case "class":
    case "abstract":
    case "interface":
    case "enum":
      return "umlClass";
    case "table":
      return "erTable";
    case "frame":
      return "groupFrame";
    default:
      return "archNode";
  }
}

export function createDefaultNode(
  kind: LldNodeKind,
  position: { x: number; y: number }
): LldNode {
  const id = makeId(kind);
  const type = reactFlowTypeForKind(kind);

  switch (kind) {
    case "class":
      return {
        id,
        type,
        position,
        data: {
          kind: "class",
          name: "NewClass",
          accent: "indigo",
          fields: [
            { id: makeId("f"), visibility: "-", name: "id", type: "string", isReadonly: true },
            { id: makeId("f"), visibility: "-", name: "createdAt", type: "Date" },
          ],
          methods: [
            {
              id: makeId("m"),
              visibility: "+",
              name: "execute",
              params: "",
              returnType: "void",
            },
          ],
        },
      };
    case "abstract":
      return {
        id,
        type,
        position,
        data: {
          kind: "abstract",
          name: "BaseEntity",
          stereotype: "abstract",
          accent: "violet",
          fields: [{ id: makeId("f"), visibility: "#", name: "id", type: "string" }],
          methods: [
            {
              id: makeId("m"),
              visibility: "+",
              name: "validate",
              params: "",
              returnType: "boolean",
              isAbstract: true,
            },
          ],
        },
      };
    case "interface":
      return {
        id,
        type,
        position,
        data: {
          kind: "interface",
          name: "IRepository",
          stereotype: "interface",
          accent: "sky",
          fields: [],
          methods: [
            {
              id: makeId("m"),
              visibility: "+",
              name: "findById",
              params: "id: string",
              returnType: "T | null",
            },
            {
              id: makeId("m"),
              visibility: "+",
              name: "save",
              params: "entity: T",
              returnType: "void",
            },
          ],
        },
      };
    case "enum":
      return {
        id,
        type,
        position,
        data: {
          kind: "enum",
          name: "Status",
          stereotype: "enum",
          accent: "amber",
          values: ["PENDING", "ACTIVE", "ARCHIVED"],
        },
      };
    case "table":
      return {
        id,
        type,
        position,
        data: {
          kind: "table",
          name: "users",
          stereotype: "table",
          accent: "emerald",
          columns: [
            { id: makeId("c"), name: "id", type: "UUID", isPrimary: true },
            { id: makeId("c"), name: "email", type: "VARCHAR(255)", isUnique: true },
            { id: makeId("c"), name: "created_at", type: "TIMESTAMP" },
          ],
        },
      };
    case "service":
      return {
        id,
        type,
        position,
        data: {
          kind: "service",
          name: "PaymentService",
          stereotype: "service",
          accent: "cyan",
          description: "Handles domain orchestration and external gateway calls.",
        },
      };
    case "actor":
      return {
        id,
        type,
        position,
        data: {
          kind: "actor",
          name: "Client User",
          stereotype: "actor",
          accent: "rose",
          description: "Interacts with the public API.",
        },
      };
    case "state":
      return {
        id,
        type,
        position,
        data: {
          kind: "state",
          name: "Processing",
          stereotype: "state",
          accent: "amber",
          description: "Active execution state.",
        },
      };
    case "note":
      return {
        id,
        type,
        position,
        data: {
          kind: "note",
          name: "Design Note",
          accent: "amber",
          body: "Document invariants, time complexity, or concurrency trade-offs here.",
        },
      };
    case "frame":
      return {
        id,
        type,
        position,
        width: 440,
        height: 280,
        zIndex: -1,
        style: { width: 440, height: 280 },
        data: {
          kind: "frame",
          name: "Domain Boundary",
          stereotype: "module",
          accent: "slate",
          body: "",
        },
      };
  }
}

export const PALETTE_ITEMS: Array<{
  kind: LldNodeKind;
  group: "UML" | "Data" | "Architecture" | "Annotate";
  label: string;
  subtitle: string;
}> = [
  { kind: "class", group: "UML", label: "Class", subtitle: "Fields & methods" },
  { kind: "interface", group: "UML", label: "Interface", subtitle: "Contract methods" },
  { kind: "abstract", group: "UML", label: "Abstract Class", subtitle: "Shared base type" },
  { kind: "enum", group: "UML", label: "Enum", subtitle: "Constant values" },
  { kind: "table", group: "Data", label: "DB Table / Entity", subtitle: "PK, FK & columns" },
  { kind: "service", group: "Architecture", label: "Service", subtitle: "Component / module" },
  { kind: "actor", group: "Architecture", label: "Actor", subtitle: "External user / role" },
  { kind: "state", group: "Architecture", label: "State", subtitle: "Lifecycle transition" },
  { kind: "note", group: "Annotate", label: "Note", subtitle: "Decisions & trade-offs" },
  { kind: "frame", group: "Annotate", label: "Boundary Frame", subtitle: "Resizable group box" },
];
