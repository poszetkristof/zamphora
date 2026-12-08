import { defineConfig } from "vitest/config"

export default defineConfig({
  // Without these, Nest cannot see the constructor types and every injection fails (ADR-0013).
  oxc: { decorator: { legacy: true, emitDecoratorMetadata: true } },
  // Read the "@/" alias from tsconfig.json, so tests and the build resolve imports the same way.
  resolve: { tsconfigPaths: true },
  test: {
    environment: "node",
  },
})
