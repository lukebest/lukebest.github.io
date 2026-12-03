import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));

function publishBrain(): Plugin {
  const sync = () => {
    const dest = path.join(root, "public", "brain");
    rmSync(dest, { recursive: true, force: true });
    mkdirSync(path.dirname(dest), { recursive: true });
    cpSync(path.join(root, "brain"), dest, { recursive: true });
  };

  return {
    name: "publish-brain",
    buildStart: sync,
    configureServer: sync,
    closeBundle() {
      const out = path.join(root, "dist");
      mkdirSync(out, { recursive: true });
      writeFileSync(path.join(out, ".nojekyll"), "");
    },
  };
}

export default defineConfig({
  base: "/",
  plugins: [react(), publishBrain()],
});
