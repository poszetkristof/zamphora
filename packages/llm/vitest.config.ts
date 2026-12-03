import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    environment: "node",
    // The package starts with no port yet, and an empty run must not fail the pipeline.
    passWithNoTests: true,
  },
})
