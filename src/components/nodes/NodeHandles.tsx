"use client";

import { Handle, Position } from "@xyflow/react";

const HANDLE_CLASS =
  "!h-2.5 !w-2.5 !rounded-full !border-2 !border-surface !bg-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100";

export function NodeHandles() {
  return (
    <>
      <Handle id="top" type="source" position={Position.Top} className={HANDLE_CLASS} />
      <Handle id="right" type="source" position={Position.Right} className={HANDLE_CLASS} />
      <Handle id="bottom" type="source" position={Position.Bottom} className={HANDLE_CLASS} />
      <Handle id="left" type="source" position={Position.Left} className={HANDLE_CLASS} />
    </>
  );
}
