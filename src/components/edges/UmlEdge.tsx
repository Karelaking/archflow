"use client";

import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  type EdgeProps,
} from "@xyflow/react";
import { RELATION_META, type LldEdge, type UmlRelationType } from "@/src/types/lld";

function markerForRelation(relation: UmlRelationType): string | undefined {
  switch (relation) {
    case "inheritance":
    case "implementation":
      return "url(#uml-triangle)";
    case "association":
    case "dependency":
      return "url(#uml-arrow)";
    case "aggregation":
      return "url(#uml-diamond-hollow)";
    case "composition":
      return "url(#uml-diamond-filled)";
    case "er":
      return undefined;
  }
}

export function UmlMarkerDefs() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute h-0 w-0 overflow-hidden"
    >
      <defs>
        <marker
          id="uml-triangle"
          viewBox="0 0 14 14"
          refX="13"
          refY="7"
          markerWidth="13"
          markerHeight="13"
          orient="auto-start-reverse"
        >
          <path
            d="M 1 1 L 13 7 L 1 13 Z"
            fill="var(--background)"
            stroke="var(--edge)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </marker>
        <marker
          id="uml-arrow"
          viewBox="0 0 12 12"
          refX="11"
          refY="6"
          markerWidth="12"
          markerHeight="12"
          orient="auto-start-reverse"
        >
          <path
            d="M 2 1.5 L 11 6 L 2 10.5"
            fill="none"
            stroke="var(--edge)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </marker>
        <marker
          id="uml-diamond-hollow"
          viewBox="0 0 18 12"
          refX="17"
          refY="6"
          markerWidth="16"
          markerHeight="12"
          orient="auto-start-reverse"
        >
          <path
            d="M 1 6 L 9 1 L 17 6 L 9 11 Z"
            fill="var(--background)"
            stroke="var(--edge)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </marker>
        <marker
          id="uml-diamond-filled"
          viewBox="0 0 18 12"
          refX="17"
          refY="6"
          markerWidth="16"
          markerHeight="12"
          orient="auto-start-reverse"
        >
          <path
            d="M 1 6 L 9 1 L 17 6 L 9 11 Z"
            fill="var(--edge)"
            stroke="var(--edge)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </marker>
      </defs>
    </svg>
  );
}

export function UmlEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}: EdgeProps<LldEdge>) {
  const relation = data?.relation ?? "association";
  const routeStyle = data?.routeStyle ?? "smoothstep";
  const meta = RELATION_META[relation];

  const [edgePath, labelX, labelY] =
    routeStyle === "bezier"
      ? getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition })
      : routeStyle === "straight"
        ? getStraightPath({ sourceX, sourceY, targetX, targetY })
        : getSmoothStepPath({
            sourceX,
            sourceY,
            sourcePosition,
            targetX,
            targetY,
            targetPosition,
            borderRadius: 10,
          });

  const markerEnd = markerForRelation(relation);
  const stroke = selected ? "var(--primary)" : "var(--edge)";

  // Position cardinality labels slightly off endpoints
  const srcLabelX = sourceX + (targetX - sourceX) * 0.14;
  const srcLabelY = sourceY + (targetY - sourceY) * 0.14 - 12;
  const tgtLabelX = sourceX + (targetX - sourceX) * 0.86;
  const tgtLabelY = sourceY + (targetY - sourceY) * 0.86 - 12;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        interactionWidth={18}
        style={{
          stroke,
          strokeWidth: selected ? 2.2 : 1.6,
          strokeDasharray: meta.dashed ? "6 4" : undefined,
        }}
        className={data?.animated ? "af-edge-animated" : undefined}
      />

      <EdgeLabelRenderer>
        {data?.sourceCardinality ? (
          <div
            style={{
              transform: `translate(-50%, -50%) translate(${srcLabelX}px,${srcLabelY}px)`,
            }}
            className="nodrag nopan pointer-events-none absolute rounded bg-background/90 px-1 font-mono text-[10px] font-semibold text-foreground-secondary"
          >
            {data.sourceCardinality}
          </div>
        ) : null}

        {data?.targetCardinality ? (
          <div
            style={{
              transform: `translate(-50%, -50%) translate(${tgtLabelX}px,${tgtLabelY}px)`,
            }}
            className="nodrag nopan pointer-events-none absolute rounded bg-background/90 px-1 font-mono text-[10px] font-semibold text-foreground-secondary"
          >
            {data.targetCardinality}
          </div>
        ) : null}

        {data?.label ? (
          <div
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            }}
            className={`nodrag nopan pointer-events-none absolute rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${
              selected
                ? "border-primary bg-card text-primary"
                : "border-border bg-surface text-foreground-secondary"
            }`}
          >
            {data.label}
          </div>
        ) : null}
      </EdgeLabelRenderer>
    </>
  );
}
