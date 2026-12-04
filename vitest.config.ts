import { readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vitest/config";

function markdownText(): Plugin {
  return {
    name: "markdown-text",
    enforce: "pre",
    load(id) {
      const file = id.split("?")[0] ?? id;
      if (!file.endsWith(".md")) return null;
      return `export default ${JSON.stringify(readFileSync(file, "utf8"))};`;
    },
  };
}

export default defineConfig({
  plugins: [react(), markdownText()],
  test: {
    environment: "happy-dom",
    include: ["src/**/*.test.tsx", "worker/**/*.test.ts"],
    setupFiles: ["vitest.setup.ts"],
  },
});
