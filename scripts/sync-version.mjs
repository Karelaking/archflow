import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const pkgPath = path.join(rootDir, "package.json");
const tauriConfPath = path.join(rootDir, "desktop", "tauri.conf.json");
const cargoTomlPath = path.join(rootDir, "desktop", "Cargo.toml");

const checkOnly = process.argv.includes("--check");

const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
const targetVersion = pkg.version;

if (typeof targetVersion !== "string" || !/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(targetVersion)) {
  console.error(`Invalid semver version in package.json: ${String(targetVersion)}`);
  process.exit(1);
}

const tauriRaw = fs.readFileSync(tauriConfPath, "utf8");
const tauriConf = JSON.parse(tauriRaw);

const cargoRaw = fs.readFileSync(cargoTomlPath, "utf8");
const cargoMatch = cargoRaw.match(/^(\[package\][\s\S]*?^version\s*=\s*")([^"]+)(")/m);
if (!cargoMatch) {
  console.error("Could not locate [package] version in desktop/Cargo.toml");
  process.exit(1);
}
const cargoVersion = cargoMatch[2];

const mismatches = [];
if (tauriConf.version !== targetVersion) {
  mismatches.push(`desktop/tauri.conf.json (${tauriConf.version} !== ${targetVersion})`);
}
if (cargoVersion !== targetVersion) {
  mismatches.push(`desktop/Cargo.toml (${cargoVersion} !== ${targetVersion})`);
}

if (checkOnly) {
  if (mismatches.length > 0) {
    console.error("Version mismatch detected:");
    for (const m of mismatches) console.error(`  - ${m}`);
    console.error("Run `pnpm version:sync` to sync desktop versions with package.json.");
    process.exit(1);
  }
  console.log(`All versions are in sync: ${targetVersion}`);
  process.exit(0);
}

if (tauriConf.version !== targetVersion) {
  tauriConf.version = targetVersion;
  const eol = tauriRaw.includes("\r\n") ? "\r\n" : "\n";
  fs.writeFileSync(
    tauriConfPath,
    JSON.stringify(tauriConf, null, 2).replace(/\n/g, eol) + eol,
    "utf8"
  );
  console.log(`Updated desktop/tauri.conf.json -> ${targetVersion}`);
}

if (cargoVersion !== targetVersion) {
  const updatedCargo = cargoRaw.replace(
    /^(\[package\][\s\S]*?^version\s*=\s*")([^"]+)(")/m,
    `$1${targetVersion}$3`
  );
  fs.writeFileSync(cargoTomlPath, updatedCargo, "utf8");
  console.log(`Updated desktop/Cargo.toml -> ${targetVersion}`);
}

if (mismatches.length === 0) {
  console.log(`All versions already in sync: ${targetVersion}`);
}
