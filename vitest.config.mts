import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      // "server-only" throws outside a React Server bundle, so tests use a stub.
      { find: "server-only", replacement: at("./tests/stubs/server-only.ts") },
      { find: /^@\//, replacement: at("./") },
    ],
  },
  test: { environment: "node", include: ["tests/**/*.test.ts"] },
});
