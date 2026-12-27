# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Software developers and engineers, serving two audiences equally:

- People practicing low-level design for system-design interviews and learning.
- Engineers designing low-level systems for real projects.

## Product Purpose

An infinite-canvas Low-Level Design (LLD) studio for UML class diagrams, ER schemas, and design-pattern diagrams that turns a diagram directly into generated code. The core workflow is sketching a design, validating it, and exporting usable source artifacts without leaving the workspace. (Purpose and workflow drawn from `app/layout.tsx` metadata and the implemented canvas, codegen, lint, and export features.)

## Positioning

Diagram-to-code studio: a purpose-built LLD canvas that generates TypeScript, Java, Python, Go, C++, SQL DDL, and Mermaid from the diagram, backed by live LLD lint diagnostics. The diagram is the input to code, not the final artifact.

## Operating Context

Runs in a browser tab or a Tauri v2 desktop window (default 1200×800, minimum 800×600) using the same Next.js frontend. Users work across multiple named diagram pages in one workspace, navigate with a command palette (Ctrl/Cmd+K) and keyboard shortcuts, and switch between system light/dark appearance and a manual override.

## Capabilities and Constraints

- **Elements:** UML class, abstract class, interface, enum, ER table, service, actor, state, note, and frame nodes; inheritance, implementation, association, dependency, aggregation, composition, and ER relationship edges with cardinalities, labels, and route styles.
- **Workspace:** multi-page `ArchFlowDocument` (schemaVersion 1), browser `localStorage` persistence (`archflow:workspace:v1`), up to 50 steps of undo/redo, copy/paste/duplicate, node locking, dagre auto-layout (top-to-bottom and left-to-right), and templates across System LLD, Design Pattern, and Starter categories.
- **Diagnostics:** unnamed/duplicate names, empty interfaces/enums/tables, missing primary keys, circular inheritance, and isolated nodes.
- **Code and export:** code generation in 7 target languages, PNG (2×) and SVG canvas export, Mermaid and workspace JSON export, and JSON workspace import with validation.
- **Firm constraints:** local-only with no backend, user accounts, or cloud sync; web and desktop ship with identical capability; MIT-licensed open source.
- **Technical:** Next.js 16 (App Router, React 19) with `@xyflow/react`, Zustand, Tailwind CSS 4, and shadcn/ui primitives; Tauri v2 Rust shell in `desktop/` bundling a static export (`TAURI_BUILD=1` → `output: "export"`).

## Brand Commitments

Name: ArchFlow. MIT-licensed open-source developer tool distributed as both a web app and a cross-platform desktop app. No binding voice, tone, or visual constraints have been stated.

## Evidence on Hand

`README.md` (product and dual-build documentation), `app/layout.tsx` (title and description metadata), `src/lib/templates.ts` (7 shipped templates including Parking Lot LLD, Rate Limiter LLD, E-Commerce ER Schema, and GoF patterns), `src/lib/codegen.ts`, `src/lib/linter.ts`, `src/store/useDiagramStore.ts`, `src/lib/export.ts`, `desktop/tauri.conf.json`, and `LICENSE` (MIT). No customer testimonials, usage metrics, benchmarks, or third-party press assets exist; future work must not fabricate them.

## Product Principles

1. Treat diagrams as a route to working code, not a drawing endpoint.
2. Give interview/learning practice and real system design equal weight in templates, defaults, and workflows.
3. Stay local-first and portable: no accounts or servers, with JSON import/export as the portability contract.
4. Keep web and desktop at capability parity from a single frontend.
5. Make LLD correctness visible while modeling, through diagnostics rather than after-the-fact review.
