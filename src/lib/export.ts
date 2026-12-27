import { toPng, toSvg } from "html-to-image";
import type { ArchFlowDocument, DiagramPage } from "@/src/types/lld";

export function downloadTextFile(filename: string, content: string, mime = "text/plain") {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function exportCanvasAsImage(
  element: HTMLElement,
  format: "png" | "svg",
  filename: string,
  backgroundColor: string
) {
  const filter = (node: HTMLElement) => {
    const className = typeof node?.className === "string" ? node.className : "";
    return (
      !className.includes("react-flow__controls") &&
      !className.includes("react-flow__minimap") &&
      !className.includes("react-flow__panel")
    );
  };

  const dataUrl =
    format === "png"
      ? await toPng(element, { backgroundColor, pixelRatio: 2, filter })
      : await toSvg(element, { backgroundColor, filter });

  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `${filename}.${format}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function serializeDocument(
  pages: DiagramPage[],
  activePageId: string
): string {
  const doc: ArchFlowDocument = {
    schemaVersion: 1,
    app: "ArchFlow",
    updatedAt: new Date().toISOString(),
    activePageId,
    pages,
  };
  return JSON.stringify(doc, null, 2) + "\n";
}

export function parseImportedDocument(raw: string): {
  doc?: ArchFlowDocument;
  error?: string;
} {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") {
      return { error: "JSON root must be an object." };
    }
    const candidate = parsed as Partial<ArchFlowDocument>;
    if (!Array.isArray(candidate.pages) || candidate.pages.length === 0) {
      return { error: 'Missing non-empty "pages" array in ArchFlow JSON.' };
    }
    for (const p of candidate.pages) {
      if (!p || typeof p.id !== "string" || typeof p.name !== "string") {
        return { error: "Each page must include string id and name fields." };
      }
      if (!Array.isArray(p.nodes) || !Array.isArray(p.edges)) {
        return { error: `Page "${p.name}" must include nodes and edges arrays.` };
      }
    }
    const activePageId =
      typeof candidate.activePageId === "string" &&
      candidate.pages.some((p) => p.id === candidate.activePageId)
        ? candidate.activePageId
        : candidate.pages[0].id;

    return {
      doc: {
        schemaVersion: 1,
        app: "ArchFlow",
        updatedAt: new Date().toISOString(),
        activePageId,
        pages: candidate.pages,
      },
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Invalid JSON syntax.",
    };
  }
}
