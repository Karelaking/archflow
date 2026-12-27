"use client";

import { invoke, isTauri } from "@tauri-apps/api/core";
import { makeId } from "@/src/lib/nodeFactory";
import { LLD_TEMPLATES } from "@/src/lib/templates";
import type { LldEdge, LldNode } from "@/src/types/lld";
import type {
  VaultEntry,
  VaultFile,
  VaultFileDocument,
  VaultFolder,
  VaultRegistry,
  VaultSnapshot,
} from "@/src/types/vault";

const REGISTRY_KEY = "archflow:vaults:registry:v1";
const FILE_EXT = ".archflow.json";

function vaultDataKey(vaultId: string): string {
  return `archflow:vault:${vaultId}:data:v1`;
}

export function isTauriRuntime(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (typeof isTauri === "function" && isTauri()) return true;
  } catch {
    // ignore
  }
  return "__TAURI_INTERNALS__" in window || "__TAURI__" in window;
}

export function slugifyName(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\-_ ]+/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || "untitled";
}

export function joinPosixPath(...parts: Array<string | null | undefined>): string {
  return parts
    .filter((p): p is string => Boolean(p && p.trim()))
    .map((p) => p.replace(/\\/g, "/").replace(/^\/+|\/+$/g, ""))
    .filter(Boolean)
    .join("/");
}

export function joinOsPath(base: string, child: string): string {
  const normalizedBase = base.trim().replace(/[\\/]+$/, "");
  const sep = normalizedBase.includes("\\") ? "\\" : "/";
  const cleanChild = child.trim().replace(/^[\\/]+|[\\/]+$/g, "");
  if (!normalizedBase) return cleanChild;
  if (!cleanChild) return normalizedBase;
  return `${normalizedBase}${sep}${cleanChild}`;
}

export function fileNameForDiagram(name: string): string {
  return `${slugifyName(name)}${FILE_EXT}`;
}

function emptyRegistry(): VaultRegistry {
  return {
    schemaVersion: 1,
    vaults: [],
    activeVaultId: null,
  };
}

function buildStarterContents(): { folders: VaultFolder[]; files: VaultFile[] } {
  const now = new Date().toISOString();
  const folderId = makeId("folder");
  const parking = LLD_TEMPLATES[0];
  const er = LLD_TEMPLATES[2];

  const folders: VaultFolder[] = [
    {
      id: folderId,
      name: "System Designs",
      parentId: null,
      path: "System Designs",
      createdAt: now,
    },
  ];

  const files: VaultFile[] = [
    {
      id: makeId("file"),
      name: "Parking Lot LLD",
      folderId,
      path: joinPosixPath("System Designs", fileNameForDiagram("Parking Lot LLD")),
      updatedAt: now,
      nodes: JSON.parse(JSON.stringify(parking.nodes)) as LldNode[],
      edges: JSON.parse(JSON.stringify(parking.edges)) as LldEdge[],
    },
    {
      id: makeId("file"),
      name: "E-Commerce Schema",
      folderId: null,
      path: fileNameForDiagram("E-Commerce Schema"),
      updatedAt: now,
      nodes: JSON.parse(JSON.stringify(er.nodes)) as LldNode[],
      edges: JSON.parse(JSON.stringify(er.edges)) as LldEdge[],
    },
  ];

  return { folders, files };
}

/* -------------------------------------------------------------------------- */
/* Browser fallback (localStorage)                                            */
/* -------------------------------------------------------------------------- */

interface BrowserVaultData {
  folders: VaultFolder[];
  files: VaultFile[];
}

function readBrowserRegistry(): VaultRegistry {
  if (typeof window === "undefined") return emptyRegistry();
  try {
    const raw = window.localStorage.getItem(REGISTRY_KEY);
    if (!raw) return emptyRegistry();
    const parsed = JSON.parse(raw) as Partial<VaultRegistry>;
    if (!Array.isArray(parsed.vaults)) return emptyRegistry();
    return {
      schemaVersion: 1,
      vaults: parsed.vaults,
      activeVaultId:
        typeof parsed.activeVaultId === "string" ? parsed.activeVaultId : null,
    };
  } catch {
    return emptyRegistry();
  }
}

function writeBrowserRegistry(registry: VaultRegistry): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REGISTRY_KEY, JSON.stringify(registry));
  } catch {
    // ignore storage errors
  }
}

function readBrowserVaultData(vaultId: string): BrowserVaultData {
  if (typeof window === "undefined") return { folders: [], files: [] };
  try {
    const raw = window.localStorage.getItem(vaultDataKey(vaultId));
    if (!raw) return { folders: [], files: [] };
    const parsed = JSON.parse(raw) as Partial<BrowserVaultData>;
    return {
      folders: Array.isArray(parsed.folders) ? parsed.folders : [],
      files: Array.isArray(parsed.files) ? parsed.files : [],
    };
  } catch {
    return { folders: [], files: [] };
  }
}

function writeBrowserVaultData(vaultId: string, data: BrowserVaultData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(vaultDataKey(vaultId), JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

/* -------------------------------------------------------------------------- */
/* Unified Vault API (Tauri Desktop FS + Browser fallback)                    */
/* -------------------------------------------------------------------------- */

export async function getDefaultVaultRoot(): Promise<string> {
  if (isTauriRuntime()) {
    try {
      return await invoke<string>("get_default_vault_root");
    } catch {
      return "";
    }
  }
  return "~/Documents/ArchFlow";
}

export type PickDirectoryResult =
  | { status: "picked"; path: string }
  | { status: "cancelled" }
  | { status: "unsupported" }
  | { status: "error"; message: string };

interface DirectoryPickerWindow extends Window {
  showDirectoryPicker?: (options?: {
    id?: string;
    mode?: "read" | "readwrite";
    startIn?: "desktop" | "documents" | "downloads" | "home";
  }) => Promise<{
    name: string;
  }>;
}

/**
 * Triggers a browser folder picker using `<input type="file" webkitdirectory>`
 * as a universal fallback when `showDirectoryPicker` is unavailable or blocked.
 */
export function pickDirectoryViaInput(): Promise<PickDirectoryResult> {
  if (typeof document === "undefined") return Promise.resolve({ status: "unsupported" });

  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.setAttribute("webkitdirectory", "");
    input.setAttribute("directory", "");
    input.style.position = "fixed";
    input.style.left = "-9999px";
    input.style.opacity = "0";

    let settled = false;
    const cleanup = () => {
      window.removeEventListener("focus", onFocus);
      input.remove();
    };
    const finish = (result: PickDirectoryResult) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(result);
    };

    const onFocus = () => {
      // Wait briefly for `change` to fire before treating focus return as cancel
      window.setTimeout(() => {
        if (!settled) finish({ status: "cancelled" });
      }, 350);
    };

    input.addEventListener("change", () => {
      const files = input.files;
      if (!files || files.length === 0) {
        finish({
          status: "error",
          message:
            "Browser folder selection returned no files (empty folders cannot be read by this browser picker). Enter the folder path manually or use the desktop app.",
        });
        return;
      }
      const rel = files[0].webkitRelativePath || "";
      const folderName = rel.split("/")[0] || files[0].name;
      finish({ status: "picked", path: `~/${folderName}` });
    });

    input.addEventListener("cancel", () => {
      finish({ status: "cancelled" });
    });

    document.body.appendChild(input);
    window.addEventListener("focus", onFocus, { once: true });
    input.click();
  });
}

export async function pickVaultDirectory(): Promise<PickDirectoryResult> {
  if (isTauriRuntime()) {
    try {
      const selected = await invoke<string | null>("pick_vault_directory");
      return selected ? { status: "picked", path: selected } : { status: "cancelled" };
    } catch (err) {
      const detail =
        typeof err === "string"
          ? err
          : err instanceof Error
            ? err.message
            : "";
      const needsRebuild = /not found|unknown command/i.test(detail);
      return {
        status: "error",
        message: needsRebuild
          ? `The running Tauri binary does not have the new vault commands yet (${detail}). Stop and restart \`pnpm tauri:dev\` to rebuild the desktop app.`
          : detail ||
            "Could not open the system folder picker. Restart `pnpm tauri:dev` to rebuild the desktop app.",
      };
    }
  }

  // Browser File System Access API (Chrome / Edge / Brave / Opera on secure origins)
  if (typeof window !== "undefined") {
    const picker = (window as DirectoryPickerWindow).showDirectoryPicker;
    if (typeof picker === "function") {
      try {
        const handle = await picker({
          id: "archflow-vault",
          mode: "readwrite",
          startIn: "documents",
        });
        if (handle?.name) {
          return { status: "picked", path: `~/${handle.name}` };
        }
        return { status: "cancelled" };
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return { status: "cancelled" };
        }
        // Blocked by iframe/insecure origin/policy — fall through to webkitdirectory input
        return await pickDirectoryViaInput();
      }
    }
    return await pickDirectoryViaInput();
  }

  return { status: "unsupported" };
}

export async function loadVaultRegistry(): Promise<VaultRegistry> {
  if (isTauriRuntime()) {
    try {
      return await invoke<VaultRegistry>("load_vault_registry");
    } catch {
      return emptyRegistry();
    }
  }
  return readBrowserRegistry();
}

export async function saveVaultRegistry(registry: VaultRegistry): Promise<void> {
  if (isTauriRuntime()) {
    await invoke("save_vault_registry", { registry });
    return;
  }
  writeBrowserRegistry(registry);
}

export async function createVault(params: {
  name: string;
  parentPath: string;
  includeStarters: boolean;
}): Promise<VaultSnapshot> {
  const name = params.name.trim() || "My Vault";
  const parentPath = params.parentPath.trim() || (await getDefaultVaultRoot());
  const starter = params.includeStarters
    ? buildStarterContents()
    : { folders: [], files: [] };

  let vault: VaultEntry;
  if (isTauriRuntime()) {
    vault = await invoke<VaultEntry>("create_vault", {
      name,
      parentPath,
    });
    for (const folder of starter.folders) {
      await invoke("create_vault_folder", {
        vaultPath: vault.path,
        relativePath: folder.path,
      });
    }
    for (const file of starter.files) {
      const doc: VaultFileDocument = {
        schemaVersion: 1,
        app: "ArchFlow",
        id: file.id,
        name: file.name,
        updatedAt: file.updatedAt,
        nodes: file.nodes,
        edges: file.edges,
      };
      await invoke("write_vault_file", {
        vaultPath: vault.path,
        relativePath: file.path,
        content: JSON.stringify(doc, null, 2),
      });
    }
  } else {
    const now = new Date().toISOString();
    const id = makeId("vault");
    vault = {
      id,
      name,
      path: joinOsPath(parentPath, slugifyName(name)),
      createdAt: now,
      updatedAt: now,
      storageKind: "browser",
    };
    writeBrowserVaultData(id, starter);
  }

  return {
    vault,
    folders: starter.folders,
    files: starter.files,
  };
}

export async function openExistingVault(path: string): Promise<VaultSnapshot> {
  const trimmed = path.trim();
  if (isTauriRuntime()) {
    const vault = await invoke<VaultEntry>("open_vault", { path: trimmed });
    const contents = await loadVaultContents(vault);
    return { vault, ...contents };
  }

  // Browser mode: create/register a local vault pointing at that display name
  const fallbackName = trimmed.split(/[\\/]/).filter(Boolean).pop() || "Opened Vault";
  return createVault({
    name: fallbackName,
    parentPath: trimmed,
    includeStarters: false,
  });
}

interface RawTauriFolder {
  name: string;
  relativePath: string;
  parentRelativePath: string | null;
}

interface RawTauriFile {
  name: string;
  relativePath: string;
  folderRelativePath: string | null;
  content: string;
  updatedAt: string;
}

export async function loadVaultContents(
  vault: VaultEntry
): Promise<{ folders: VaultFolder[]; files: VaultFile[] }> {
  if (isTauriRuntime() && vault.storageKind === "tauri-fs") {
    const raw = await invoke<{
      folders: RawTauriFolder[];
      files: RawTauriFile[];
    }>("load_vault_contents", { vaultPath: vault.path });

    const folderIdByPath = new Map<string, string>();
    const sortedFolders = [...raw.folders].sort(
      (a, b) => a.relativePath.length - b.relativePath.length
    );

    const folders: VaultFolder[] = sortedFolders.map((f) => {
      const id = makeId("folder");
      folderIdByPath.set(f.relativePath, id);
      return {
        id,
        name: f.name,
        parentId: f.parentRelativePath
          ? (folderIdByPath.get(f.parentRelativePath) ?? null)
          : null,
        path: f.relativePath,
        createdAt: new Date().toISOString(),
      };
    });

    const files: VaultFile[] = raw.files.map((file) => {
      let parsed: Partial<VaultFileDocument> = {};
      try {
        parsed = JSON.parse(file.content) as Partial<VaultFileDocument>;
      } catch {
        parsed = {};
      }
      const fallbackName = file.name.replace(/\.archflow\.json$/i, "");
      return {
        id: typeof parsed.id === "string" ? parsed.id : makeId("file"),
        name: typeof parsed.name === "string" && parsed.name.trim() ? parsed.name : fallbackName,
        folderId: file.folderRelativePath
          ? (folderIdByPath.get(file.folderRelativePath) ?? null)
          : null,
        path: file.relativePath,
        updatedAt:
          typeof parsed.updatedAt === "string" ? parsed.updatedAt : file.updatedAt,
        nodes: Array.isArray(parsed.nodes) ? parsed.nodes : [],
        edges: Array.isArray(parsed.edges) ? parsed.edges : [],
      };
    });

    return { folders, files };
  }

  return readBrowserVaultData(vault.id);
}

export async function persistVaultFolderCreate(
  vault: VaultEntry,
  folder: VaultFolder,
  allFolders: VaultFolder[],
  allFiles: VaultFile[]
): Promise<void> {
  if (isTauriRuntime() && vault.storageKind === "tauri-fs") {
    await invoke("create_vault_folder", {
      vaultPath: vault.path,
      relativePath: folder.path,
    });
    return;
  }
  writeBrowserVaultData(vault.id, { folders: allFolders, files: allFiles });
}

export async function persistVaultFolderRename(
  vault: VaultEntry,
  oldRelativePath: string,
  newName: string,
  allFolders: VaultFolder[],
  allFiles: VaultFile[]
): Promise<void> {
  if (isTauriRuntime() && vault.storageKind === "tauri-fs") {
    await invoke("rename_vault_folder", {
      vaultPath: vault.path,
      relativePath: oldRelativePath,
      newName,
    });
    return;
  }
  writeBrowserVaultData(vault.id, { folders: allFolders, files: allFiles });
}

export async function persistVaultFolderDelete(
  vault: VaultEntry,
  relativePath: string,
  allFolders: VaultFolder[],
  allFiles: VaultFile[]
): Promise<void> {
  if (isTauriRuntime() && vault.storageKind === "tauri-fs") {
    await invoke("delete_vault_folder", {
      vaultPath: vault.path,
      relativePath,
    });
    return;
  }
  writeBrowserVaultData(vault.id, { folders: allFolders, files: allFiles });
}

export async function persistVaultFileWrite(
  vault: VaultEntry,
  file: VaultFile,
  allFolders: VaultFolder[],
  allFiles: VaultFile[]
): Promise<void> {
  if (isTauriRuntime() && vault.storageKind === "tauri-fs") {
    const doc: VaultFileDocument = {
      schemaVersion: 1,
      app: "ArchFlow",
      id: file.id,
      name: file.name,
      updatedAt: file.updatedAt,
      nodes: file.nodes,
      edges: file.edges,
    };
    await invoke("write_vault_file", {
      vaultPath: vault.path,
      relativePath: file.path,
      content: JSON.stringify(doc, null, 2),
    });
    return;
  }
  writeBrowserVaultData(vault.id, { folders: allFolders, files: allFiles });
}

export async function persistVaultFileMove(
  vault: VaultEntry,
  oldRelativePath: string,
  newRelativePath: string,
  file: VaultFile,
  allFolders: VaultFolder[],
  allFiles: VaultFile[]
): Promise<void> {
  if (isTauriRuntime() && vault.storageKind === "tauri-fs") {
    if (oldRelativePath !== newRelativePath) {
      await invoke("rename_vault_file", {
        vaultPath: vault.path,
        oldRelativePath,
        newRelativePath,
      });
    }
    await persistVaultFileWrite(vault, file, allFolders, allFiles);
    return;
  }
  writeBrowserVaultData(vault.id, { folders: allFolders, files: allFiles });
}

export async function persistVaultFileDelete(
  vault: VaultEntry,
  relativePath: string,
  allFolders: VaultFolder[],
  allFiles: VaultFile[]
): Promise<void> {
  if (isTauriRuntime() && vault.storageKind === "tauri-fs") {
    await invoke("delete_vault_file", {
      vaultPath: vault.path,
      relativePath,
    });
    return;
  }
  writeBrowserVaultData(vault.id, { folders: allFolders, files: allFiles });
}
