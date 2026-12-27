"use client";

import {
  AlertCircleIcon,
  MultipleCrossCancelIcon,
  UploadBarUpIcon,
} from "@pikaicons/core-free";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { AppIcon } from "@/components/icon";
import { parseImportedDocument } from "@/src/lib/export";
import { useDiagramStore } from "@/src/store/useDiagramStore";

export function ImportDialog() {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [raw, setRaw] = useState("");
  const [error, setError] = useState<string | null>(null);

  const open = useDiagramStore((s) => s.importOpen);
  const setOpen = useDiagramStore((s) => s.setImportOpen);
  const importDocument = useDiagramStore((s) => s.importDocument);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setRaw(text);
    setError(null);
  };

  const handleImport = () => {
    const result = parseImportedDocument(raw);
    if (result.error || !result.doc) {
      setError(result.error ?? "Invalid ArchFlow JSON.");
      return;
    }
    importDocument(result.doc);
    dialogRef.current?.close();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="import-dialog-title"
      {...({ closedby: "any" } as Record<string, unknown>)}
      onClose={() => {
        setOpen(false);
        setRaw("");
        setError(null);
        if (dialogRef.current) dialogRef.current.returnValue = "";
      }}
      className="af-modal m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-border bg-popover p-0 text-popover-foreground shadow-lg"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h1 id="import-dialog-title" className="font-heading text-sm font-semibold">
          Import ArchFlow JSON into vault
        </h1>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close import dialog"
          className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <AppIcon icon={MultipleCrossCancelIcon} size={15} />
        </button>
      </div>

      <div className="flex flex-col gap-3 p-4 text-xs">
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface px-4 py-4 text-muted-foreground transition-colors hover:border-brand-purple hover:text-foreground">
          <AppIcon icon={UploadBarUpIcon} size={16} />
          <span>Choose a .json workspace file</span>
          <input
            type="file"
            accept=".json,application/json"
            onChange={(e) => void handleFile(e)}
            className="sr-only"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium text-muted-foreground">
            Or paste ArchFlow JSON
          </span>
          <textarea
            rows={8}
            autoFocus
            value={raw}
            onChange={(e) => {
              setRaw(e.target.value);
              setError(null);
            }}
            placeholder='{"schemaVersion": 1, "pages": [...]}'
            className="w-full rounded-lg border border-input bg-background p-2.5 font-mono text-[11px] text-foreground focus-visible:border-brand-purple"
          />
        </label>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-2.5 text-[11px] text-destructive"
          >
            <AppIcon icon={AlertCircleIcon} size={14} className="mt-0.5" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="h-8 rounded-lg border border-border px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!raw.trim()}
            onClick={handleImport}
            className="h-8 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            Import into vault
          </button>
        </div>
      </div>
    </dialog>
  );
}
