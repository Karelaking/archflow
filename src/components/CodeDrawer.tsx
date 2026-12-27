"use client";

import { Check, Copy, Download, X } from "lucide-react";
import { useMemo, useState } from "react";
import { generateCode } from "@/src/lib/codegen";
import { downloadTextFile } from "@/src/lib/export";
import { useDiagramStore } from "@/src/store/useDiagramStore";
import { CODE_LANGUAGE_META, type CodeLanguage } from "@/src/types/lld";

const LANG_KEYS = Object.keys(CODE_LANGUAGE_META) as CodeLanguage[];

export function CodeDrawer() {
  const [language, setLanguage] = useState<CodeLanguage>("typescript");
  const [copied, setCopied] = useState(false);

  const open = useDiagramStore((s) => s.codeDrawerOpen);
  const setOpen = useDiagramStore((s) => s.setCodeDrawerOpen);
  const pages = useDiagramStore((s) => s.pages);
  const activePageId = useDiagramStore((s) => s.activePageId);

  const activePage = pages.find((p) => p.id === activePageId) ?? pages[0];
  const code = useMemo(
    () => generateCode(language, activePage.nodes, activePage.edges),
    [language, activePage.nodes, activePage.edges]
  );

  if (!open) return null;

  const meta = CODE_LANGUAGE_META[language];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleDownload = () => {
    const safeName =
      activePage.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "archflow";
    downloadTextFile(`${safeName}.${meta.ext}`, code, meta.mime);
  };

  return (
    <section
      aria-label="Generated code and Mermaid view"
      className="flex h-64 w-full shrink-0 flex-col border-t border-border bg-surface"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-1.5">
        <div className="af-scroll flex items-center gap-1 overflow-x-auto">
          {LANG_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setLanguage(key)}
              className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                language === key
                  ? "bg-primary-soft text-primary"
                  : "text-foreground-secondary hover:bg-accent hover:text-foreground"
              }`}
            >
              {CODE_LANGUAGE_META[key].label}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[11px] font-medium text-foreground hover:bg-accent"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-success" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[11px] font-medium text-foreground hover:bg-accent"
          >
            <Download className="h-3.5 w-3.5" />.{meta.ext}
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close code panel"
            className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <pre className="af-scroll flex-1 overflow-auto bg-background px-4 py-3 font-mono text-[12px] leading-relaxed text-foreground">
        <code>{code}</code>
      </pre>
    </section>
  );
}
