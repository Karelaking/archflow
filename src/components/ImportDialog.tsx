"use client";

import { AlertCircle, Upload, X } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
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
      className="af-modal m-auto w-full max-w-lg rounded-xl border border-border bg-surface p-0 text-foreground shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h1 id="import-dialog-title" className="text-sm font-semibold">
          Import ArchFlow Workspace JSON
        </h1>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close import dialog"
          className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-3 p-4 text-xs">
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-background px-4 py-4 text-foreground-secondary hover:border-primary hover:text-foreground">
          <Upload className="h-4 w-4" />
          <span>Choose a `.json` workspace file</span>
          <input
            type="file"
            accept=".json,application/json"
            onChange={(e) => void handleFile(e)}
            className="sr-only"
          />
        </label>

        <label className="block space-y-1">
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
            className="w-full rounded-md border border-border bg-background p-2.5 font-mono text-[11px] text-foreground focus:border-primary focus:outline-none"
          />
        </label>

        {error ? (
          <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-2.5 text-[11px] text-destructive">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-md border border-border px-3 py-1.5 font-medium text-foreground-secondary hover:bg-accent hover:text-foreground"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!raw.trim()}
            onClick={handleImport}
            className="rounded-md bg-primary px-3 py-1.5 font-medium text-primary-foreground hover:opacity-90 disabled:opacity-40"
          >
            Import Workspace
          </button>
        </div>
      </div>
    </dialog>
  );
}
