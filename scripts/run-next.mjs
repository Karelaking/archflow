import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const mode = process.argv[2];
if (mode !== "dev" && mode !== "build") {
  console.error(`Usage: node scripts/run-next.mjs <dev|build> [...args]`);
  process.exit(1);
}

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");
const extraArgs = process.argv.slice(3);

const child = spawn(process.execPath, [nextBin, mode, ...extraArgs], {
  stdio: "inherit",
  env: {
    ...process.env,
    TAURI_BUILD: "1",
  },
});

child.on("error", (err) => {
  console.error(err);
  process.exit(1);
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
  }
  process.exit(code ?? 1);
});
