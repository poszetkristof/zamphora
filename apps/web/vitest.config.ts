import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [react()],
  // Read the "@/" alias from tsconfig.json, so tests resolve imports the way Next.js does.
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
  },
})
