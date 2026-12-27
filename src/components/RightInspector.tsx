"use client";

import {
  AlertCircle,
  AlertTriangle,
  ArrowLeftRight,
  Copy,
  Info,
  Lock,
  PanelRightClose,
  Plus,
  Trash2,
  Unlock,
} from "lucide-react";
import { useMemo } from "react";
import { lintDiagram } from "@/src/lib/linter";
import { makeId } from "@/src/lib/nodeFactory";
import { useDiagramStore } from "@/src/store/useDiagramStore";
import {
  ACCENT_META,
  RELATION_META,
  type AccentColor,
  type EdgeRouteStyle,
  type UmlRelationType,
  type Visibility,
} from "@/src/types/lld";

const ACCENT_KEYS = Object.keys(ACCENT_META) as AccentColor[];
const RELATION_KEYS = Object.keys(RELATION_META) as UmlRelationType[];

export function RightInspector() {
  const rightOpen = useDiagramStore((s) => s.rightOpen);
  const setRightOpen = useDiagramStore((s) => s.setRightOpen);
  const pages = useDiagramStore((s) => s.pages);
  const activePageId = useDiagramStore((s) => s.activePageId);
  const selectedNodeId = useDiagramStore((s) => s.selectedNodeId);
  const selectedEdgeId = useDiagramStore((s) => s.selectedEdgeId);
  const updateNodeData = useDiagramStore((s) => s.updateNodeData);
  const updateEdgeData = useDiagramStore((s) => s.updateEdgeData);
  const reverseEdge = useDiagramStore((s) => s.reverseEdge);
  const toggleNodeLock = useDiagramStore((s) => s.toggleNodeLock);
  const duplicateSelectedNode = useDiagramStore((s) => s.duplicateSelectedNode);
  const deleteSelected = useDiagramStore((s) => s.deleteSelected);
  const defaultRelation = useDiagramStore((s) => s.defaultRelation);
  const setDefaultRelation = useDiagramStore((s) => s.setDefaultRelation);
  const defaultRouteStyle = useDiagramStore((s) => s.defaultRouteStyle);
  const setDefaultRouteStyle = useDiagramStore((s) => s.setDefaultRouteStyle);
  const requestFocusNode = useDiagramStore((s) => s.requestFocusNode);
  const pushHistory = useDiagramStore((s) => s.pushHistory);

  const activePage = pages.find((p) => p.id === activePageId) ?? pages[0];
  const nodes = activePage.nodes;
  const edges = activePage.edges;

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;
  const selectedEdge = edges.find((e) => e.id === selectedEdgeId) ?? null;
  const diagnostics = useMemo(() => lintDiagram(nodes, edges), [nodes, edges]);

  if (!rightOpen) return null;

  const inputCls =
    "w-full rounded-md border border-border bg-background px-2 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none";

  return (
    <aside
      aria-label="Inspector panel"
      className="flex h-full w-76 shrink-0 flex-col border-l border-border bg-surface"
    >
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <h2 className="text-xs font-semibold text-foreground">
          {selectedNode
            ? `Inspector · ${selectedNode.data.kind}`
            : selectedEdge
              ? "Inspector · Relationship"
              : "Workspace & Diagnostics"}
        </h2>
        <button
          type="button"
          onClick={() => setRightOpen(false)}
          title="Collapse inspector"
          aria-label="Collapse inspector"
          className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <PanelRightClose className="h-4 w-4" />
        </button>
      </div>

      <div className="af-scroll flex-1 overflow-y-auto p-3 text-xs">
        {/* NODE INSPECTOR */}
        {selectedNode ? (
          <div className="space-y-4">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleNodeLock(selectedNode.id)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[11px] font-medium text-foreground-secondary hover:bg-accent hover:text-foreground"
              >
                {selectedNode.data.locked ? (
                  <>
                    <Unlock className="h-3 w-3" /> Unlock
                  </>
                ) : (
                  <>
                    <Lock className="h-3 w-3" /> Lock
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={duplicateSelectedNode}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[11px] font-medium text-foreground-secondary hover:bg-accent hover:text-foreground"
              >
                <Copy className="h-3 w-3" /> Duplicate
              </button>
              <button
                type="button"
                onClick={deleteSelected}
                title="Delete element"
                aria-label="Delete element"
                className="inline-flex items-center justify-center rounded-md border border-destructive/30 bg-destructive/10 px-2 py-1 text-destructive hover:bg-destructive/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="block space-y-1">
                <span className="text-[10.5px] font-medium uppercase tracking-wide text-muted-foreground">
                  Name
                </span>
                <input
                  type="text"
                  value={selectedNode.data.name}
                  onFocus={pushHistory}
                  onChange={(e) =>
                    updateNodeData(selectedNode.id, { name: e.target.value })
                  }
                  className={inputCls}
                />
              </label>

              {selectedNode.data.kind !== "note" ? (
                <label className="block space-y-1">
                  <span className="text-[10.5px] font-medium uppercase tracking-wide text-muted-foreground">
                    Stereotype
                  </span>
                  <input
                    type="text"
                    value={selectedNode.data.stereotype ?? ""}
                    placeholder="e.g., service, singleton, dto"
                    onFocus={pushHistory}
                    onChange={(e) =>
                      updateNodeData(selectedNode.id, {
                        stereotype: e.target.value || undefined,
                      })
                    }
                    className={`${inputCls} font-mono`}
                  />
                </label>
              ) : null}

              <div>
                <span className="mb-1.5 block text-[10.5px] font-medium uppercase tracking-wide text-muted-foreground">
                  Accent Color
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ACCENT_KEYS.map((key) => {
                    const active = selectedNode.data.accent === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        title={ACCENT_META[key].label}
                        aria-label={`Color ${ACCENT_META[key].label}`}
                        onClick={() => updateNodeData(selectedNode.id, { accent: key })}
                        className={`h-5 w-5 rounded-full transition-transform ${
                          active ? "scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-surface" : "hover:scale-105"
                        }`}
                        style={{ backgroundColor: ACCENT_META[key].hex }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* CLASS / ABSTRACT / INTERFACE FIELDS */}
            {["class", "abstract", "interface"].includes(selectedNode.data.kind) ? (
              <>
                <div className="space-y-2 border-t border-border pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Fields ({selectedNode.data.fields?.length ?? 0})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        pushHistory();
                        updateNodeData(selectedNode.id, {
                          fields: [
                            ...(selectedNode.data.fields ?? []),
                            { id: makeId("f"), visibility: "-", name: "field", type: "string" },
                          ],
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded bg-primary-soft px-2 py-0.5 text-[10.5px] font-medium text-primary"
                    >
                      <Plus className="h-3 w-3" /> Add
                    </button>
                  </div>
                  <div className="space-y-2">
                    {(selectedNode.data.fields ?? []).map((f, idx) => (
                      <div
                        key={f.id}
                        className="space-y-1.5 rounded-md border border-border bg-card p-2"
                      >
                        <div className="flex gap-1">
                          <select
                            aria-label="Field visibility"
                            value={f.visibility}
                            onChange={(e) => {
                              const next = [...(selectedNode.data.fields ?? [])];
                              next[idx] = { ...f, visibility: e.target.value as Visibility };
                              updateNodeData(selectedNode.id, { fields: next });
                            }}
                            className="w-11 rounded border border-border bg-background px-1 py-1 font-mono text-[11px] text-foreground"
                          >
                            <option value="+">+</option>
                            <option value="-">-</option>
                            <option value="#">#</option>
                            <option value="~">~</option>
                          </select>
                          <input
                            type="text"
                            value={f.name}
                            aria-label="Field name"
                            placeholder="name"
                            onChange={(e) => {
                              const next = [...(selectedNode.data.fields ?? [])];
                              next[idx] = { ...f, name: e.target.value };
                              updateNodeData(selectedNode.id, { fields: next });
                            }}
                            className={`${inputCls} font-mono text-[11px]`}
                          />
                          <button
                            type="button"
                            aria-label="Remove field"
                            onClick={() => {
                              pushHistory();
                              updateNodeData(selectedNode.id, {
                                fields: (selectedNode.data.fields ?? []).filter((x) => x.id !== f.id),
                              });
                            }}
                            className="rounded px-1 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={f.type}
                            aria-label="Field type"
                            placeholder="type"
                            onChange={(e) => {
                              const next = [...(selectedNode.data.fields ?? [])];
                              next[idx] = { ...f, type: e.target.value };
                              updateNodeData(selectedNode.id, { fields: next });
                            }}
                            className={`${inputCls} font-mono text-[11px]`}
                          />
                          <label className="flex shrink-0 items-center gap-1 text-[10px] text-foreground-secondary">
                            <input
                              type="checkbox"
                              checked={Boolean(f.isStatic)}
                              onChange={(e) => {
                                const next = [...(selectedNode.data.fields ?? [])];
                                next[idx] = { ...f, isStatic: e.target.checked };
                                updateNodeData(selectedNode.id, { fields: next });
                              }}
                            />
                            static
                          </label>
                          <label className="flex shrink-0 items-center gap-1 text-[10px] text-foreground-secondary">
                            <input
                              type="checkbox"
                              checked={Boolean(f.isReadonly)}
                              onChange={(e) => {
                                const next = [...(selectedNode.data.fields ?? [])];
                                next[idx] = { ...f, isReadonly: e.target.checked };
                                updateNodeData(selectedNode.id, { fields: next });
                              }}
                            />
                            ro
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* METHODS */}
                <div className="space-y-2 border-t border-border pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Methods ({selectedNode.data.methods?.length ?? 0})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        pushHistory();
                        updateNodeData(selectedNode.id, {
                          methods: [
                            ...(selectedNode.data.methods ?? []),
                            {
                              id: makeId("m"),
                              visibility: "+",
                              name: "doWork",
                              params: "",
                              returnType: "void",
                            },
                          ],
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded bg-primary-soft px-2 py-0.5 text-[10.5px] font-medium text-primary"
                    >
                      <Plus className="h-3 w-3" /> Add
                    </button>
                  </div>
                  <div className="space-y-2">
                    {(selectedNode.data.methods ?? []).map((m, idx) => (
                      <div
                        key={m.id}
                        className="space-y-1.5 rounded-md border border-border bg-card p-2"
                      >
                        <div className="flex gap-1">
                          <select
                            aria-label="Method visibility"
                            value={m.visibility}
                            onChange={(e) => {
                              const next = [...(selectedNode.data.methods ?? [])];
                              next[idx] = { ...m, visibility: e.target.value as Visibility };
                              updateNodeData(selectedNode.id, { methods: next });
                            }}
                            className="w-11 rounded border border-border bg-background px-1 py-1 font-mono text-[11px] text-foreground"
                          >
                            <option value="+">+</option>
                            <option value="-">-</option>
                            <option value="#">#</option>
                            <option value="~">~</option>
                          </select>
                          <input
                            type="text"
                            value={m.name}
                            aria-label="Method name"
                            placeholder="method"
                            onChange={(e) => {
                              const next = [...(selectedNode.data.methods ?? [])];
                              next[idx] = { ...m, name: e.target.value };
                              updateNodeData(selectedNode.id, { methods: next });
                            }}
                            className={`${inputCls} font-mono text-[11px]`}
                          />
                          <button
                            type="button"
                            aria-label="Remove method"
                            onClick={() => {
                              pushHistory();
                              updateNodeData(selectedNode.id, {
                                methods: (selectedNode.data.methods ?? []).filter((x) => x.id !== m.id),
                              });
                            }}
                            className="rounded px-1 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="text"
                            value={m.params}
                            aria-label="Method parameters"
                            placeholder="params"
                            onChange={(e) => {
                              const next = [...(selectedNode.data.methods ?? [])];
                              next[idx] = { ...m, params: e.target.value };
                              updateNodeData(selectedNode.id, { methods: next });
                            }}
                            className={`${inputCls} font-mono text-[11px]`}
                          />
                          <input
                            type="text"
                            value={m.returnType}
                            aria-label="Method return type"
                            placeholder="returnType"
                            onChange={(e) => {
                              const next = [...(selectedNode.data.methods ?? [])];
                              next[idx] = { ...m, returnType: e.target.value };
                              updateNodeData(selectedNode.id, { methods: next });
                            }}
                            className={`${inputCls} font-mono text-[11px]`}
                          />
                        </div>
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-1 text-[10px] text-foreground-secondary">
                            <input
                              type="checkbox"
                              checked={Boolean(m.isStatic)}
                              onChange={(e) => {
                                const next = [...(selectedNode.data.methods ?? [])];
                                next[idx] = { ...m, isStatic: e.target.checked };
                                updateNodeData(selectedNode.id, { methods: next });
                              }}
                            />
                            static
                          </label>
                          <label className="flex items-center gap-1 text-[10px] text-foreground-secondary">
                            <input
                              type="checkbox"
                              checked={Boolean(m.isAbstract)}
                              onChange={(e) => {
                                const next = [...(selectedNode.data.methods ?? [])];
                                next[idx] = { ...m, isAbstract: e.target.checked };
                                updateNodeData(selectedNode.id, { methods: next });
                              }}
                            />
                            abstract
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : null}

            {/* ENUM VALUES */}
            {selectedNode.data.kind === "enum" ? (
              <div className="space-y-2 border-t border-border pt-3">
                <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Values (one per line)
                </span>
                <textarea
                  rows={6}
                  value={(selectedNode.data.values ?? []).join("\n")}
                  onFocus={pushHistory}
                  onChange={(e) =>
                    updateNodeData(selectedNode.id, {
                      values: e.target.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className={`${inputCls} font-mono text-[11px] leading-relaxed`}
                />
              </div>
            ) : null}

            {/* DB TABLE COLUMNS */}
            {selectedNode.data.kind === "table" ? (
              <div className="space-y-2 border-t border-border pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Columns ({selectedNode.data.columns?.length ?? 0})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      pushHistory();
                      updateNodeData(selectedNode.id, {
                        columns: [
                          ...(selectedNode.data.columns ?? []),
                          { id: makeId("c"), name: "column_name", type: "VARCHAR(255)" },
                        ],
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded bg-primary-soft px-2 py-0.5 text-[10.5px] font-medium text-primary"
                  >
                    <Plus className="h-3 w-3" /> Add
                  </button>
                </div>
                <div className="space-y-2">
                  {(selectedNode.data.columns ?? []).map((col, idx) => (
                    <div
                      key={col.id}
                      className="space-y-1.5 rounded-md border border-border bg-card p-2"
                    >
                      <div className="flex gap-1">
                        <input
                          type="text"
                          value={col.name}
                          aria-label="Column name"
                          onChange={(e) => {
                            const next = [...(selectedNode.data.columns ?? [])];
                            next[idx] = { ...col, name: e.target.value };
                            updateNodeData(selectedNode.id, { columns: next });
                          }}
                          className={`${inputCls} font-mono text-[11px]`}
                        />
                        <button
                          type="button"
                          aria-label="Remove column"
                          onClick={() => {
                            pushHistory();
                            updateNodeData(selectedNode.id, {
                              columns: (selectedNode.data.columns ?? []).filter((x) => x.id !== col.id),
                            });
                          }}
                          className="rounded px-1 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={col.type}
                        aria-label="Column SQL type"
                        onChange={(e) => {
                          const next = [...(selectedNode.data.columns ?? [])];
                          next[idx] = { ...col, type: e.target.value };
                          updateNodeData(selectedNode.id, { columns: next });
                        }}
                        className={`${inputCls} font-mono text-[11px]`}
                      />
                      <div className="flex items-center gap-2.5 text-[10px] text-foreground-secondary">
                        <label className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={Boolean(col.isPrimary)}
                            onChange={(e) => {
                              const next = [...(selectedNode.data.columns ?? [])];
                              next[idx] = { ...col, isPrimary: e.target.checked };
                              updateNodeData(selectedNode.id, { columns: next });
                            }}
                          />
                          PK
                        </label>
                        <label className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={Boolean(col.isForeign)}
                            onChange={(e) => {
                              const next = [...(selectedNode.data.columns ?? [])];
                              next[idx] = { ...col, isForeign: e.target.checked };
                              updateNodeData(selectedNode.id, { columns: next });
                            }}
                          />
                          FK
                        </label>
                        <label className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={Boolean(col.isUnique)}
                            onChange={(e) => {
                              const next = [...(selectedNode.data.columns ?? [])];
                              next[idx] = { ...col, isUnique: e.target.checked };
                              updateNodeData(selectedNode.id, { columns: next });
                            }}
                          />
                          UQ
                        </label>
                        <label className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={Boolean(col.isNullable)}
                            onChange={(e) => {
                              const next = [...(selectedNode.data.columns ?? [])];
                              next[idx] = { ...col, isNullable: e.target.checked };
                              updateNodeData(selectedNode.id, { columns: next });
                            }}
                          />
                          NULL
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* DESCRIPTION / NOTE BODY */}
            {selectedNode.data.kind === "note" ? (
              <label className="block space-y-1 border-t border-border pt-3">
                <span className="text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Note Content
                </span>
                <textarea
                  rows={6}
                  value={selectedNode.data.body ?? ""}
                  onFocus={pushHistory}
                  onChange={(e) =>
                    updateNodeData(selectedNode.id, { body: e.target.value })
                  }
                  className={inputCls}
                />
              </label>
            ) : (
              <label className="block space-y-1 border-t border-border pt-3">
                <span className="text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Description / Notes
                </span>
                <textarea
                  rows={3}
                  value={selectedNode.data.description ?? ""}
                  placeholder="Optional design rationale or invariants..."
                  onFocus={pushHistory}
                  onChange={(e) =>
                    updateNodeData(selectedNode.id, { description: e.target.value })
                  }
                  className={inputCls}
                />
              </label>
            )}
          </div>
        ) : selectedEdge ? (
          /* EDGE INSPECTOR */
          <div className="space-y-4">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => reverseEdge(selectedEdge.id)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[11px] font-medium text-foreground-secondary hover:bg-accent hover:text-foreground"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" /> Reverse
              </button>
              <button
                type="button"
                onClick={deleteSelected}
                className="inline-flex items-center justify-center gap-1 rounded-md border border-destructive/30 bg-destructive/10 px-2.5 py-1 text-[11px] font-medium text-destructive hover:bg-destructive/20"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                Relationship Type
              </span>
              <div className="space-y-1">
                {RELATION_KEYS.map((key) => {
                  const meta = RELATION_META[key];
                  const active = (selectedEdge.data?.relation ?? "association") === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        pushHistory();
                        updateEdgeData(selectedEdge.id, { relation: key });
                      }}
                      className={`flex w-full items-center justify-between rounded-md border px-2.5 py-1.5 text-left transition-colors ${
                        active
                          ? "border-primary bg-primary-soft text-primary"
                          : "border-border bg-card text-foreground hover:bg-accent"
                      }`}
                    >
                      <span className="font-medium">{meta.label}</span>
                      <span className="font-mono text-[10px] opacity-75">{meta.short}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                Label
              </span>
              <input
                type="text"
                value={selectedEdge.data?.label ?? ""}
                placeholder="e.g., uses, notifies, creates"
                onFocus={pushHistory}
                onChange={(e) =>
                  updateEdgeData(selectedEdge.id, { label: e.target.value })
                }
                className={inputCls}
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Source Card.
                </span>
                <input
                  type="text"
                  value={selectedEdge.data?.sourceCardinality ?? ""}
                  placeholder="1"
                  onChange={(e) =>
                    updateEdgeData(selectedEdge.id, {
                      sourceCardinality: e.target.value,
                    })
                  }
                  className={`${inputCls} font-mono`}
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Target Card.
                </span>
                <input
                  type="text"
                  value={selectedEdge.data?.targetCardinality ?? ""}
                  placeholder="0..*"
                  onChange={(e) =>
                    updateEdgeData(selectedEdge.id, {
                      targetCardinality: e.target.value,
                    })
                  }
                  className={`${inputCls} font-mono`}
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                Routing Style
              </span>
              <select
                value={selectedEdge.data?.routeStyle ?? "smoothstep"}
                onChange={(e) =>
                  updateEdgeData(selectedEdge.id, {
                    routeStyle: e.target.value as EdgeRouteStyle,
                  })
                }
                className={inputCls}
              >
                <option value="smoothstep">Orthogonal (Smooth Step)</option>
                <option value="bezier">Curved (Bezier)</option>
                <option value="straight">Straight</option>
              </select>
            </label>

            <label className="flex items-center justify-between rounded-md border border-border bg-card px-2.5 py-2">
              <span className="font-medium text-foreground">Animate flow</span>
              <input
                type="checkbox"
                checked={Boolean(selectedEdge.data?.animated)}
                onChange={(e) =>
                  updateEdgeData(selectedEdge.id, { animated: e.target.checked })
                }
              />
            </label>
          </div>
        ) : (
          /* WORKSPACE OVERVIEW & DIAGNOSTICS */
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-border bg-card p-2.5">
                <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                  Elements
                </div>
                <div className="mt-0.5 text-lg font-semibold text-foreground">
                  {nodes.length}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-card p-2.5">
                <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                  Relations
                </div>
                <div className="mt-0.5 text-lg font-semibold text-foreground">
                  {edges.length}
                </div>
              </div>
            </div>

            <div className="space-y-2 border-t border-border pt-3">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                New Connection Defaults
              </h3>
              <label className="block space-y-1">
                <span className="text-[11px] text-foreground-secondary">
                  Relationship
                </span>
                <select
                  value={defaultRelation}
                  onChange={(e) => setDefaultRelation(e.target.value as UmlRelationType)}
                  className={inputCls}
                >
                  {RELATION_KEYS.map((key) => (
                    <option key={key} value={key}>
                      {RELATION_META[key].label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] text-foreground-secondary">
                  Line style
                </span>
                <select
                  value={defaultRouteStyle}
                  onChange={(e) => setDefaultRouteStyle(e.target.value as EdgeRouteStyle)}
                  className={inputCls}
                >
                  <option value="smoothstep">Orthogonal</option>
                  <option value="bezier">Curved</option>
                  <option value="straight">Straight</option>
                </select>
              </label>
            </div>

            <div className="space-y-2 border-t border-border pt-3">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                LLD Diagnostics ({diagnostics.length})
              </h3>
              {diagnostics.length === 0 ? (
                <div className="rounded-lg border border-success-border bg-success-soft p-2.5 text-[11px] text-success">
                  No structural issues detected.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {diagnostics.map((d) => {
                    const Icon =
                      d.severity === "error"
                        ? AlertCircle
                        : d.severity === "warning"
                          ? AlertTriangle
                          : Info;
                    const color =
                      d.severity === "error"
                        ? "text-destructive border-destructive/30 bg-destructive/10"
                        : d.severity === "warning"
                          ? "text-amber-500 border-amber-500/30 bg-amber-500/10"
                          : "text-sky-500 border-sky-500/30 bg-sky-500/10";
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => d.nodeId && requestFocusNode(d.nodeId)}
                        className={`flex w-full items-start gap-2 rounded-md border p-2 text-left text-[11px] transition-opacity hover:opacity-90 ${color}`}
                      >
                        <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span className="leading-snug text-foreground">
                          {d.message}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-1.5 border-t border-border pt-3 text-[11px] text-foreground-secondary">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                Shortcuts
              </h3>
              <div className="flex justify-between">
                <span>Command palette</span>
                <kbd className="rounded border border-border px-1 font-mono text-[10px]">
                  Ctrl/⌘ K
                </kbd>
              </div>
              <div className="flex justify-between">
                <span>Undo / Redo</span>
                <kbd className="rounded border border-border px-1 font-mono text-[10px]">
                  Ctrl/⌘ Z / ⇧Z
                </kbd>
              </div>
              <div className="flex justify-between">
                <span>Copy / Paste</span>
                <kbd className="rounded border border-border px-1 font-mono text-[10px]">
                  Ctrl/⌘ C / V
                </kbd>
              </div>
              <div className="flex justify-between">
                <span>Duplicate</span>
                <kbd className="rounded border border-border px-1 font-mono text-[10px]">
                  Ctrl/⌘ D
                </kbd>
              </div>
              <div className="flex justify-between">
                <span>Delete selected</span>
                <kbd className="rounded border border-border px-1 font-mono text-[10px]">
                  Del / ⌫
                </kbd>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
