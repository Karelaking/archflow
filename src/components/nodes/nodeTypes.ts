import type { NodeTypes } from "@xyflow/react";
import { ArchNode, GroupFrameNode } from "@/src/components/nodes/ArchNode";
import { ErTableNode } from "@/src/components/nodes/ErTableNode";
import { UmlClassNode } from "@/src/components/nodes/UmlClassNode";

export const nodeTypes: NodeTypes = {
  umlClass: UmlClassNode,
  erTable: ErTableNode,
  archNode: ArchNode,
  groupFrame: GroupFrameNode,
};
