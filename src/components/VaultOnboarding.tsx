"use client";

import {
  AlertCircleIcon,
  FolderIcon,
  LayerThreeIcon,
  MultipleCrossCancelIcon,
  PlusIcon,
} from "@pikaicons/core-free";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { AppIcon } from "@/components/icon";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import {
  getDefaultVaultRoot,
  isTauriRuntime,
  joinOsPath,
  pickVaultDirectory,
  slugifyName,
} from "@/src/lib/vaultStorage";
import { useDiagramStore } from "@/src/store/useDiagramStore";

interface VaultOnboardingProps {
  mode: "onboarding" | "create" | "open";
  onClose?: () => void;
}

export function VaultOnboarding({ mode, onClose }: VaultOnboardingProps) {
  const isModal = mode !== "onboarding";
  const [tab, setTab] = useState<"create" | "open">(mode === "open" ? "open" : "create");
  const [vaultName, setVaultName] = useState("My Architecture Vault");
  const [parentPath, setParentPath] = useState("");
  const [openPath, setOpenPath] = useState("");
  const [includeStarters, setIncludeStarters] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const desktopMode = useSyncExternalStore(
    () => () => {},
    () => isTauriRuntime(),
    () => false
  );

  const createVaultAndActivate = useDiagramStore((s) => s.createVaultAndActivate);
  const openVaultAndActivate = useDiagramStore((s) => s.openVaultAndActivate);

  useEffect(() => {
    let active = true;
    void getDefaultVaultRoot().then((root) => {
      if (!active) return;
      setParentPath((prev) => prev || root);
    });
    return () => {
      active = false;
    };
  }, []);

  const resolvedPath = joinOsPath(parentPath, slugifyName(vaultName));

  const handleBrowseCreate = async () => {
    setError(null);
    setPicking(true);
    try {
      const result = await pickVaultDirectory();
      if (result.status === "picked") {
        setParentPath(result.path);
      } else if (result.status === "error") {
        setError(result.message);
      } else if (result.status === "unsupported") {
        setError(
          "Your browser does not support folder picking here. Enter a path manually."
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open folder picker.");
    } finally {
      setPicking(false);
    }
  };

  const handleBrowseOpen = async () => {
    setError(null);
    setPicking(true);
    try {
      const result = await pickVaultDirectory();
      if (result.status === "picked") {
        setOpenPath(result.path);
      } else if (result.status === "error") {
        setError(result.message);
      } else if (result.status === "unsupported") {
        setError(
          "Your browser does not support folder picking here. Enter a path manually."
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open folder picker.");
    } finally {
      setPicking(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (tab === "create") {
      if (!vaultName.trim()) {
        setError("Enter a name for your vault.");
        return;
      }
      if (!parentPath.trim()) {
        setError("Choose a folder location on your system.");
        return;
      }
      setSubmitting(true);
      try {
        await createVaultAndActivate({
          name: vaultName.trim(),
          parentPath: parentPath.trim(),
          includeStarters,
        });
        onClose?.();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not create vault.");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!openPath.trim()) {
      setError("Select or enter the path to an existing vault folder.");
      return;
    }
    setSubmitting(true);
    try {
      await openVaultAndActivate(openPath.trim());
      onClose?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open vault.");
    } finally {
      setSubmitting(false);
    }
  };

  const card = (
    <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-lg">
      {isModal && onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close vault dialog"
          className="absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <AppIcon icon={MultipleCrossCancelIcon} size={16} />
        </button>
      ) : null}

      <div className="mb-6 flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <AppIcon icon={LayerThreeIcon} size={16} />
          </div>
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            ArchFlow Vaults
          </span>
        </div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
          {isModal ? "Add or open a vault" : "Set up your first vault"}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          A vault is a workspace folder for your diagrams. Create multiple vaults,
          organize designs in folders, or place files directly at the vault root.
        </p>
      </div>

      {/* Mode tabs */}
      <div
        role="tablist"
        aria-label="Vault setup mode"
        className="mb-5 flex rounded-lg border border-border bg-surface p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "create"}
          onClick={() => {
            setTab("create");
            setError(null);
          }}
          className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            tab === "create"
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Create new vault
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "open"}
          onClick={() => {
            setTab("open");
            setError(null);
          }}
          className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            tab === "open"
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Open existing folder
        </button>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
        {tab === "create" ? (
          <>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-foreground">Vault name</span>
              <input
                type="text"
                autoFocus
                value={vaultName}
                onChange={(e) => {
                  setVaultName(e.target.value);
                  setError(null);
                }}
                placeholder="e.g., System Designs"
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-brand-purple"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="vault-location" className="text-xs font-medium text-foreground">
                Location on your system
              </label>
              <div className="flex gap-2">
                <input
                  id="vault-location"
                  type="text"
                  value={parentPath}
                  onChange={(e) => {
                    setParentPath(e.target.value);
                    setError(null);
                  }}
                  placeholder="/path/to/vaults"
                  className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 font-mono text-xs text-foreground placeholder:text-muted-foreground focus-visible:border-brand-purple"
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={picking}
                  onClick={() => void handleBrowseCreate()}
                  className="h-9 shrink-0 rounded-lg px-3 text-xs"
                >
                  <AppIcon icon={FolderIcon} size={14} className="text-muted-foreground" />
                  {picking ? "Opening…" : "Browse"}
                </Button>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg bg-surface px-2.5 py-2 text-[11px] text-muted-foreground">
                <span className="shrink-0 font-medium text-foreground">Vault path:</span>
                <span className="truncate font-mono">{resolvedPath || "—"}</span>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-surface/60 px-3 py-2.5 text-xs text-foreground">
              <input
                type="checkbox"
                checked={includeStarters}
                onChange={(e) => setIncludeStarters(e.target.checked)}
                className="size-4 rounded border-input accent-brand-purple"
              />
              <span>
                Include starter diagrams{" "}
                <span className="text-muted-foreground">
                  (folder &amp; root file examples)
                </span>
              </span>
            </label>
          </>
        ) : (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="open-vault-path" className="text-xs font-medium text-foreground">
              Existing vault folder
            </label>
            <div className="flex gap-2">
              <input
                id="open-vault-path"
                type="text"
                autoFocus
                value={openPath}
                onChange={(e) => {
                  setOpenPath(e.target.value);
                  setError(null);
                }}
                placeholder="/path/to/existing-vault"
                className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 font-mono text-xs text-foreground placeholder:text-muted-foreground focus-visible:border-brand-purple"
              />
              <Button
                type="button"
                variant="outline"
                disabled={picking}
                onClick={() => void handleBrowseOpen()}
                className="h-9 shrink-0 rounded-lg px-3 text-xs"
              >
                <AppIcon icon={FolderIcon} size={14} className="text-muted-foreground" />
                {picking ? "Opening…" : "Browse"}
              </Button>
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Opens an existing folder containing `.archflow.json` files and subfolders.
            </p>
          </div>
        )}

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            <AppIcon icon={AlertCircleIcon} size={14} className="mt-0.5" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="mt-2 flex flex-col gap-3">
          <div className="flex items-center justify-end gap-2">
            {isModal && onClose ? (
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="h-9 rounded-lg px-4 text-xs"
              >
                Cancel
              </Button>
            ) : null}
            <Button
              type="submit"
              disabled={submitting}
              className="h-9 rounded-lg px-4 text-xs"
            >
              <AppIcon icon={tab === "create" ? PlusIcon : FolderIcon} size={14} />
              {submitting
                ? "Preparing…"
                : tab === "create"
                  ? "Create vault"
                  : "Open vault"}
            </Button>
          </div>

          {!desktopMode ? (
            <p className="border-t border-border pt-3 text-[11px] leading-relaxed text-muted-foreground">
              Running in browser preview: vaults, folders, and files are stored locally
              in this browser. The ArchFlow desktop app reads and writes real folders and
              <code className="mx-1 rounded bg-surface px-1 py-0.5 font-mono text-[11px]">
                .archflow.json
              </code>
              files directly at the selected system location.
            </p>
          ) : null}
        </div>
      </form>
    </div>
  );

  if (isModal) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Manage vaults"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose?.();
        }}
      >
        {card}
      </div>
    );
  }

  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center justify-center bg-surface px-4 py-12">
      <div className="absolute top-4 right-4">
        <ModeToggle variant="outline" size="icon" />
      </div>
      {card}
    </main>
  );
}
