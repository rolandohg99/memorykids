import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
  esbuild: {
    // Los servicios de Nest usan decoradores y metadatos de tipos
    target: "es2021",
  },
});
