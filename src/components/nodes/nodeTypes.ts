import type { NodeTypes } from "@xyflow/react";
import { AbstractClassNode } from "@/src/components/nodes/AbstractClassNode";
import { ActorNode } from "@/src/components/nodes/ActorNode";
import { ClassNode } from "@/src/components/nodes/ClassNode";
import { EnumNode } from "@/src/components/nodes/EnumNode";
import { ErTableNode } from "@/src/components/nodes/ErTableNode";
import { GroupFrameNode } from "@/src/components/nodes/GroupFrameNode";
import { InterfaceNode } from "@/src/components/nodes/InterfaceNode";
import { NoteNode } from "@/src/components/nodes/NoteNode";
import { ServiceNode } from "@/src/components/nodes/ServiceNode";
import { StateNode } from "@/src/components/nodes/StateNode";

export const nodeTypes: NodeTypes = {
  class: ClassNode,
  interface: InterfaceNode,
  abstract: AbstractClassNode,
  enum: EnumNode,
  table: ErTableNode,
  service: ServiceNode,
  actor: ActorNode,
  state: StateNode,
  note: NoteNode,
  frame: GroupFrameNode,
};
