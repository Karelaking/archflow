"use client";

import {
  CopyCopiedIcon,
  CopyIcon,
  DownloadBarDownIcon,
  MultipleCrossCancelIcon,
} from "@pikaicons/core-free";
import { useMemo, useState } from "react";
import { AppIcon } from "@/components/icon";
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

  const activePage = pages.find((p) => p.id === activePageId) ?? null;
  const code = useMemo(
    () =>
      activePage
        ? generateCode(language, activePage.nodes, activePage.edges)
        : "// Open or create a diagram file to generate code.",
    [language, activePage]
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
      activePage?.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "archflow";
    downloadTextFile(`${safeName}.${meta.ext}`, code, meta.mime);
  };

  return (
    <section
      aria-label="Generated code and Mermaid view"
      className="flex h-64 w-full shrink-0 flex-col border-t border-border bg-surface"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-1.5">
        <div className="af-scroll-hidden tab-fade-mask flex items-center gap-1 overflow-x-auto px-1">
          {LANG_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setLanguage(key)}
              className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                language === key
                  ? "bg-brand-purple-soft text-brand-purple"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {CODE_LANGUAGE_META[key].label}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
          >
            {copied ? (
              <>
                <AppIcon icon={CopyCopiedIcon} size={13} className="text-success" />
                Copied
              </>
            ) : (
              <>
                <AppIcon icon={CopyIcon} size={13} className="text-muted-foreground" />
                Copy
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 font-mono text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
          >
            <AppIcon icon={DownloadBarDownIcon} size={13} className="text-muted-foreground" />
            .{meta.ext}
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close code panel"
            className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <AppIcon icon={MultipleCrossCancelIcon} size={15} />
          </button>
        </div>
      </div>

      <pre className="af-scroll flex-1 overflow-auto bg-background px-4 py-3 font-mono text-xs leading-relaxed text-foreground">
        <code>{code}</code>
      </pre>
    </section>
  );
}
