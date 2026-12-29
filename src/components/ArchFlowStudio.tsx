"use client";

import { ReactFlowProvider } from "@xyflow/react";
import { useEffect, useRef } from "react";
import { CanvasWorkspace } from "@/src/components/CanvasWorkspace";
import { CodeDrawer } from "@/src/components/CodeDrawer";
import { CommandPalette } from "@/src/components/CommandPalette";
import { HomeView } from "@/src/components/HomeView";
import { ImportDialog } from "@/src/components/ImportDialog";
import { LeftPalette } from "@/src/components/LeftPalette";
import { RightInspector } from "@/src/components/RightInspector";
import { TopBar } from "@/src/components/TopBar";
import { VaultExplorer } from "@/src/components/VaultExplorer";
import { VaultOnboarding } from "@/src/components/VaultOnboarding";
import { useDiagramStore } from "@/src/store/useDiagramStore";

export function ArchFlowStudio() {
  const canvasContainerRef = useRef<HTMLDivElement | null>(null);

  const hydrated = useDiagramStore((s) => s.hydrated);
  const vaults = useDiagramStore((s) => s.vaults);
  const activeView = useDiagramStore((s) => s.activeView);
  const vaultModalOpen = useDiagramStore((s) => s.vaultModalOpen);
  const setVaultModalOpen = useDiagramStore((s) => s.setVaultModalOpen);

  const hydrate = useDiagramStore((s) => s.hydrate);
  const undo = useDiagramStore((s) => s.undo);
  const redo = useDiagramStore((s) => s.redo);
  const duplicateSelectedNode = useDiagramStore((s) => s.duplicateSelectedNode);
  const copySelectedNode = useDiagramStore((s) => s.copySelectedNode);
  const pasteClipboardNode = useDiagramStore((s) => s.pasteClipboardNode);
  const setCommandOpen = useDiagramStore((s) => s.setCommandOpen);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(true);
        return;
      }

      if (isEditing) return;

      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      } else if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        duplicateSelectedNode();
      } else if (mod && e.key.toLowerCase() === "c") {
        copySelectedNode();
      } else if (mod && e.key.toLowerCase() === "v") {
        pasteClipboardNode();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [copySelectedNode, duplicateSelectedNode, pasteClipboardNode, redo, setCommandOpen, undo]);

  if (!hydrated) {
    return (
      <div className="flex h-dvh w-full items-center justify-center bg-background text-sm text-muted-foreground">
        Loading workspace…
      </div>
    );
  }

  if (vaults.length === 0) {
    return <VaultOnboarding mode="onboarding" />;
  }

  return (
    <ReactFlowProvider>
      <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-background text-foreground">
        {activeView === "canvas" ? (
          <TopBar canvasContainerRef={canvasContainerRef} />
        ) : null}

        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          <VaultExplorer />
          {activeView === "home" ? (
            <HomeView />
          ) : (
            <>
              <LeftPalette />
              <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                <CanvasWorkspace canvasContainerRef={canvasContainerRef} />
                <CodeDrawer />
              </div>
              <RightInspector />
            </>
          )}
        </div>

        <CommandPalette />
        <ImportDialog />
        {vaultModalOpen ? (
          <VaultOnboarding
            mode={vaultModalOpen}
            onClose={() => setVaultModalOpen(null)}
          />
        ) : null}
      </div>
    </ReactFlowProvider>
  );
}
