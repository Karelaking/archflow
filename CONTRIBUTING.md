# Contributing to ArchFlow

Thank you for your interest in contributing to ArchFlow!

## Prerequisites

- **Node.js** 22+ and **pnpm** 12+ (`corepack enable`)
- **Rust** stable (`rustup`) for desktop development
- **Platform dependencies for Tauri v2**:
  - **Windows**: Microsoft Visual Studio C++ Build Tools (with Windows SDK) and WebView2
  - **Linux (Debian/Ubuntu)**:
    ```bash
    sudo apt-get update
    sudo apt-get install -y \
      libwebkit2gtk-4.1-dev \
      libappindicator3-dev \
      librsvg2-dev \
      patchelf \
      xdg-utils
    ```
  - **macOS**: Xcode Command Line Tools (`xcode-select --install`)

## Development Workflow

1. Fork and clone the repository.
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Run the app:
   - Web app: `pnpm dev`
   - Desktop app: `pnpm tauri:dev`
4. Make your changes in a feature branch.
5. Run checks before opening a pull request:
   ```bash
   pnpm version:check
   pnpm lint
   pnpm typecheck
   pnpm build
   pnpm build:desktop
   ```
   If you modified anything in `desktop/`:
   ```bash
   cd desktop
   cargo fmt --check
   cargo clippy --all-targets -- -D warnings
   cargo check
   ```

## Versioning & Releases

`package.json` is the source of truth for the project version. After bumping the version in `package.json`, run:

```bash
pnpm version:sync
```

This keeps `desktop/tauri.conf.json` and `desktop/Cargo.toml` in sync. Pushing a version bump to `main` automatically triggers the GitHub Actions release workflow to build and publish installers for Windows, Linux, and macOS.

## Reporting Issues & Security

- Use the GitHub issue templates for bug reports and feature requests.
- For security vulnerabilities, please follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## Code of Conduct

By participating in this project, you agree to abide by the [Code of Conduct](CODE_OF_CONDUCT.md).
