import type { LldEdge, LldNode } from "@/src/types/lld";

export type VaultStorageKind = "tauri-fs" | "browser";

export interface VaultEntry {
  id: string;
  name: string;
  /** OS directory path (desktop) or logical path / picked directory label (browser) */
  path: string;
  createdAt: string;
  updatedAt: string;
  storageKind: VaultStorageKind;
}

export interface VaultFolder {
  id: string;
  name: string;
  /** null means directly inside the vault root */
  parentId: string | null;
  /** Relative POSIX path inside the vault, e.g. "backend/services" */
  path: string;
  createdAt: string;
}

export interface VaultFile {
  id: string;
  name: string;
  /** null means directly inside the vault root */
  folderId: string | null;
  /** Relative POSIX path inside the vault, e.g. "backend/orders.archflow.json" */
  path: string;
  updatedAt: string;
  nodes: LldNode[];
  edges: LldEdge[];
}

export interface VaultSnapshot {
  vault: VaultEntry;
  folders: VaultFolder[];
  files: VaultFile[];
}

export interface VaultRegistry {
  schemaVersion: 1;
  vaults: VaultEntry[];
  activeVaultId: string | null;
}

export interface VaultFileDocument {
  schemaVersion: 1;
  app: "ArchFlow";
  id: string;
  name: string;
  updatedAt: string;
  nodes: LldNode[];
  edges: LldEdge[];
}
