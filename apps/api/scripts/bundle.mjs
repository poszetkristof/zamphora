// Bundles the compiled API for Lambda, with the settings CDK will use (01-iac-plan.md §4.4).
// It reads dist/main.js from `nest build`, never the .ts source: esbuild cannot write decorator metadata.
import { build } from "esbuild"

await build({
  entryPoints: ["dist/main.js"],
  outfile: "dist/lambda/api/index.mjs",
  bundle: true,
  platform: "node",
  target: "node26",
  format: "esm",
  minify: true,
  sourcemap: true,
  external: [
    "@aws-sdk/*",
    "sharp",
    // Nest loads these only for features this app does not use. Validation is Zod, not these.
    "@nestjs/microservices",
    "@nestjs/microservices/*",
    "@nestjs/websockets/*",
    "class-transformer",
    "class-validator",
  ],
  // Some bundled packages are CommonJS and call require(). An ES module has no require, so add one.
  banner: {
    js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
  },
})
