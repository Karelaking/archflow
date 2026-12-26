# ArchFlow

ArchFlow is a single-repository web and desktop application built with **Next.js 16** and **Tauri v2**.

- **Web app**: Standard Next.js app (with `cacheComponents` and `partialPrefetching` enabled).
- **Desktop app**: Native cross-platform desktop app in [`desktop/`](desktop/) (instead of `src-tauri/`), bundling Next.js via static export (`output: "export"`).

## Repository Structure

```text
archflow/
├── app/                      # Next.js App Router frontend (shared by web & desktop)
├── desktop/                  # Tauri v2 Rust backend & config (Cargo.toml, tauri.conf.json, src/, icons/)
├── public/                   # Static assets
├── scripts/
│   ├── run-next.mjs          # Cross-platform wrapper that sets TAURI_BUILD=1
│   └── sync-version.mjs      # Keeps package.json, desktop/tauri.conf.json, desktop/Cargo.toml in sync
├── .github/
│   ├── workflows/
│   │   ├── ci.yml            # Web & desktop CI checks
│   │   └── release.yml       # Auto-builds & publishes desktop releases on version bump
│   ├── ISSUE_TEMPLATE/
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── dependabot.yml
└── next.config.ts            # Dual-mode config (web SSR vs Tauri static export)
```

## Getting Started

### Install Dependencies

```bash
pnpm install
```

### Web Development & Build

```bash
pnpm dev      # Start Next.js dev server on http://localhost:3000
pnpm build    # Build production web app (with Cache Components & Partial Prefetching)
pnpm start    # Serve production web build
```

### Desktop Development & Build (Tauri v2)

Before building locally, make sure you have Rust (`rustup`) and the [Tauri v2 prerequisites](https://v2.tauri.app/start/prerequisites/) installed for your OS:

- **Windows**: Visual Studio C++ Build Tools (MSVC + Windows SDK) and WebView2
- **Linux (Ubuntu/Debian)**:
  ```bash
  sudo apt-get update
  sudo apt-get install -y libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf xdg-utils
  ```
- **macOS**: Xcode Command Line Tools (`xcode-select --install`)

```bash
pnpm tauri:dev      # Run Next.js (static-export dev mode) inside the Tauri window
pnpm build:desktop  # Build only the Next.js static export into out/
pnpm tauri:build    # Build native desktop installers into desktop/target/release/bundle/
```

## How Dual Builds Work

[`next.config.ts`](next.config.ts) switches modes automatically based on `TAURI_BUILD=1` (set by `scripts/run-next.mjs`):

| Mode | Command | Next.js Options |
| --- | --- | --- |
| **Web** | `pnpm dev` / `pnpm build` | `cacheComponents: true`, `partialPrefetching: true` |
| **Desktop** | `pnpm dev:desktop` / `pnpm build:desktop` | `output: "export"`, `images: { unoptimized: true }`, dev `assetPrefix` |

## Automated Releases (CI/CD)

Pushing a version bump in `package.json` to `main` (with synced `desktop/` versions) automatically triggers [`.github/workflows/release.yml`](.github/workflows/release.yml), which builds and publishes a GitHub Release with SHA-256 checksums for:

- **Windows**: `.exe` (NSIS) & `.msi`
- **Linux**: `.AppImage`, `.deb`, `.rpm`
- **macOS**: `.dmg` (Apple Silicon `aarch64` & Intel `x86_64`)

To bump the version:

```bash
# 1. Update "version" in package.json (e.g., 0.1.0 -> 0.2.0)
# 2. Sync desktop/tauri.conf.json and desktop/Cargo.toml:
pnpm version:sync
# 3. Verify and push to main:
pnpm version:check
```

You can also trigger a release manually from **Actions → Release Desktop → Run workflow**.

## Quality Checks

```bash
pnpm version:check
pnpm lint
pnpm typecheck
pnpm build
pnpm build:desktop
```

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE)
