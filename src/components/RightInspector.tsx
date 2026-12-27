"use client";

import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CopyIcon,
  DeleteDustbin01Icon,
  InformationCircleIcon,
  LockCloseIcon,
  LockOpenIcon,
  MultipleCrossCancelIcon,
  PlusIcon,
  RefreshIcon,
} from "@pikaicons/core-free";
import { useMemo } from "react";
import { AppIcon } from "@/components/icon";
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

  const activePage = pages.find((p) => p.id === activePageId) ?? null;
  const nodes = useMemo(() => activePage?.nodes ?? [], [activePage]);
  const edges = useMemo(() => activePage?.edges ?? [], [activePage]);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;
  const selectedEdge = edges.find((e) => e.id === selectedEdgeId) ?? null;
  const diagnostics = useMemo(() => lintDiagram(nodes, edges), [nodes, edges]);

  if (!rightOpen) return null;

  const inputCls =
    "w-full rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus-visible:border-brand-purple";

  const labelCls =
    "font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground";

  return (
    <aside
      aria-label="Inspector panel"
      className="absolute inset-y-0 right-0 z-20 flex h-full w-76 shrink-0 flex-col border-l border-sidebar-border bg-sidebar md:static"
    >
      <div className="flex items-center justify-between border-b border-sidebar-border px-3 py-2">
        <h2 className="font-heading text-xs font-semibold text-foreground">
          {selectedNode
            ? `Inspector · ${selectedNode.data.kind}`
            : selectedEdge
              ? "Inspector · Relationship"
              : "Workspace & Diagnostics"}
        </h2>
        <button
          type="button"
          onClick={() => setRightOpen(false)}
          title="Close inspector"
          aria-label="Close inspector"
          className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
        >
          <AppIcon icon={MultipleCrossCancelIcon} size={15} />
        </button>
      </div>

      <div className="af-scroll flex-1 overflow-y-auto p-3 text-xs">
        {/* NODE INSPECTOR */}
        {selectedNode ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleNodeLock(selectedNode.id)}
                className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
              >
                {selectedNode.data.locked ? (
                  <>
                    <AppIcon icon={LockOpenIcon} size={13} className="text-muted-foreground" />
                    Unlock
                  </>
                ) : (
                  <>
                    <AppIcon icon={LockCloseIcon} size={13} className="text-muted-foreground" />
                    Lock
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={duplicateSelectedNode}
                className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
              >
                <AppIcon icon={CopyIcon} size={13} className="text-muted-foreground" />
                Duplicate
              </button>
              <button
                type="button"
                onClick={deleteSelected}
                title="Delete element"
                aria-label="Delete element"
                className="inline-flex size-8 items-center justify-center rounded-lg border border-destructive/30 bg-destructive/10 text-destructive transition-colors hover:bg-destructive/20"
              >
                <AppIcon icon={DeleteDustbin01Icon} size={14} />
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              <label className="flex flex-col gap-1">
                <span className={labelCls}>Name</span>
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
                <label className="flex flex-col gap-1">
                  <span className={labelCls}>Stereotype</span>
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

              <div className="flex flex-col gap-1.5">
                <span className={labelCls}>Color tag</span>
                <div className="flex flex-wrap gap-1.5">
                  {ACCENT_KEYS.map((key) => {
                    const active = selectedNode.data.accent === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        title={ACCENT_META[key].label}
                        aria-label={`Color ${ACCENT_META[key].label}`}
                        aria-pressed={active}
                        onClick={() => updateNodeData(selectedNode.id, { accent: key })}
                        className={`size-5 rounded-full transition-transform ${
                          active
                            ? "scale-110 ring-2 ring-brand-purple ring-offset-2 ring-offset-sidebar"
                            : "hover:scale-105"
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
                <div className="flex flex-col gap-2 border-t border-sidebar-border pt-3">
                  <div className="flex items-center justify-between">
                    <span className={`${labelCls} tabular-nums`}>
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
                      className="inline-flex items-center gap-1 rounded-md bg-brand-purple-soft px-2 py-0.5 text-[11px] font-medium text-brand-purple"
                    >
                      <AppIcon icon={PlusIcon} size={12} /> Add
                    </button>
                  </div>
                  <div className="flex flex-col gap-2">
                    {(selectedNode.data.fields ?? []).map((f, idx) => (
                      <div
                        key={f.id}
                        className="flex flex-col gap-1.5 rounded-xl border border-border bg-card p-2"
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
                            className="w-11 rounded-lg border border-input bg-background px-1 py-1 font-mono text-[11px] text-foreground"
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
                            className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-destructive"
                          >
                            <AppIcon icon={DeleteDustbin01Icon} size={13} />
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
                          <label className="flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground">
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
                          <label className="flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground">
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
                <div className="flex flex-col gap-2 border-t border-sidebar-border pt-3">
                  <div className="flex items-center justify-between">
                    <span className={`${labelCls} tabular-nums`}>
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
                      className="inline-flex items-center gap-1 rounded-md bg-brand-purple-soft px-2 py-0.5 text-[11px] font-medium text-brand-purple"
                    >
                      <AppIcon icon={PlusIcon} size={12} /> Add
                    </button>
                  </div>
                  <div className="flex flex-col gap-2">
                    {(selectedNode.data.methods ?? []).map((m, idx) => (
                      <div
                        key={m.id}
                        className="flex flex-col gap-1.5 rounded-xl border border-border bg-card p-2"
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
                            className="w-11 rounded-lg border border-input bg-background px-1 py-1 font-mono text-[11px] text-foreground"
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
                            className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-destructive"
                          >
                            <AppIcon icon={DeleteDustbin01Icon} size={13} />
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
                        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                          <label className="flex items-center gap-1">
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
                          <label className="flex items-center gap-1">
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
              <label className="flex flex-col gap-1.5 border-t border-sidebar-border pt-3">
                <span className={labelCls}>Values (one per line)</span>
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
              </label>
            ) : null}

            {/* DB TABLE COLUMNS */}
            {selectedNode.data.kind === "table" ? (
              <div className="flex flex-col gap-2 border-t border-sidebar-border pt-3">
                <div className="flex items-center justify-between">
                  <span className={`${labelCls} tabular-nums`}>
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
                    className="inline-flex items-center gap-1 rounded-md bg-brand-purple-soft px-2 py-0.5 text-[11px] font-medium text-brand-purple"
                  >
                    <AppIcon icon={PlusIcon} size={12} /> Add
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  {(selectedNode.data.columns ?? []).map((col, idx) => (
                    <div
                      key={col.id}
                      className="flex flex-col gap-1.5 rounded-xl border border-border bg-card p-2"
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
                          className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-destructive"
                        >
                          <AppIcon icon={DeleteDustbin01Icon} size={13} />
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
                      <div className="flex items-center gap-2.5 text-[11px] text-muted-foreground">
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
              <label className="flex flex-col gap-1.5 border-t border-sidebar-border pt-3">
                <span className={labelCls}>Note Content</span>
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
              <label className="flex flex-col gap-1.5 border-t border-sidebar-border pt-3">
                <span className={labelCls}>Description / Notes</span>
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
          <div className="flex flex-col gap-4">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => reverseEdge(selectedEdge.id)}
                className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
              >
                <AppIcon icon={RefreshIcon} size={13} className="text-muted-foreground" />
                Reverse
              </button>
              <button
                type="button"
                onClick={deleteSelected}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive/10 px-2.5 text-[11px] font-medium text-destructive transition-colors hover:bg-destructive/20"
              >
                <AppIcon icon={DeleteDustbin01Icon} size={13} />
                Delete
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className={labelCls}>Relationship Type</span>
              <div className="flex flex-col gap-1">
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
                      className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                        active
                          ? "border-brand-purple bg-brand-purple-soft text-brand-purple"
                          : "border-border bg-card text-foreground hover:bg-accent"
                      }`}
                    >
                      <span className="font-medium">{meta.label}</span>
                      <span className="font-mono text-[11px] opacity-80">{meta.short}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex flex-col gap-1">
              <span className={labelCls}>Label</span>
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
              <label className="flex flex-col gap-1">
                <span className={labelCls}>Source Card.</span>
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
              <label className="flex flex-col gap-1">
                <span className={labelCls}>Target Card.</span>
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

            <label className="flex flex-col gap-1">
              <span className={labelCls}>Routing Style</span>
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

            <label className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2">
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
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-border bg-card p-3">
                <div className={labelCls}>Elements</div>
                <div className="mt-1 font-heading text-lg font-semibold tabular-nums text-foreground">
                  {nodes.length}
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card p-3">
                <div className={labelCls}>Relations</div>
                <div className="mt-1 font-heading text-lg font-semibold tabular-nums text-foreground">
                  {edges.length}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-sidebar-border pt-3">
              <h3 className={labelCls}>New Connection Defaults</h3>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-muted-foreground">Relationship</span>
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
              <label className="flex flex-col gap-1">
                <span className="text-[11px] text-muted-foreground">Line style</span>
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

            <div className="flex flex-col gap-2 border-t border-sidebar-border pt-3">
              <h3 className={`${labelCls} tabular-nums`}>
                LLD Diagnostics ({diagnostics.length})
              </h3>
              {diagnostics.length === 0 ? (
                <div className="rounded-xl border border-success/30 bg-success/10 p-2.5 text-[11px] text-success">
                  No structural issues detected.
                </div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {diagnostics.map((d) => {
                    const icon =
                      d.severity === "error"
                        ? AlertCircleIcon
                        : d.severity === "warning"
                          ? AlertTriangleIcon
                          : InformationCircleIcon;
                    const tone =
                      d.severity === "error"
                        ? "text-destructive border-destructive/30 bg-destructive/10"
                        : d.severity === "warning"
                          ? "text-warning border-warning/30 bg-warning/10"
                          : "text-brand-purple border-brand-purple/30 bg-brand-purple-soft";
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => d.nodeId && requestFocusNode(d.nodeId)}
                        className={`flex w-full items-start gap-2 rounded-xl border p-2.5 text-left text-[11px] transition-opacity hover:opacity-90 ${tone}`}
                      >
                        <AppIcon icon={icon} size={14} className="mt-0.5" />
                        <span className="leading-snug text-foreground">{d.message}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5 border-t border-sidebar-border pt-3 text-[11px] text-muted-foreground">
              <h3 className={labelCls}>Shortcuts</h3>
              <div className="flex justify-between">
                <span>Command palette</span>
                <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[11px]">
                  Ctrl/⌘ K
                </kbd>
              </div>
              <div className="flex justify-between">
                <span>Undo / Redo</span>
                <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[11px]">
                  Ctrl/⌘ Z / ⇧Z
                </kbd>
              </div>
              <div className="flex justify-between">
                <span>Copy / Paste</span>
                <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[11px]">
                  Ctrl/⌘ C / V
                </kbd>
              </div>
              <div className="flex justify-between">
                <span>Duplicate</span>
                <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[11px]">
                  Ctrl/⌘ D
                </kbd>
              </div>
              <div className="flex justify-between">
                <span>Delete selected</span>
                <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[11px]">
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
