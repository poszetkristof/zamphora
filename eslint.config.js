// @ts-check
import { defineConfig } from "eslint/config"
import tseslint from "typescript-eslint"

// These borders hold in every file. A later block that sets the same rule replaces it,
// so each later block starts from this list again.
const BORDER_PATTERNS = [
  {
    group: ["**/apps/**", "**/packages/**", "../../*"],
    message:
      "Do not import across an app or package border with a relative path. Use the package name, for example @zamphora/contracts.",
  },
  {
    group: ["**/packages/contracts", "@zamphora/contracts/*"],
    message: "Import the contracts only as @zamphora/contracts, never by a path into the package.",
  },
]

const ANTHROPIC_SDK_PATTERN = {
  group: ["@anthropic-ai/sdk", "@anthropic-ai/sdk/*"],
  message:
    "The Anthropic SDK is allowed only in packages/llm/src/adapters/. Everything else calls the model through LlmProvider.",
}

const BROWSER_STORAGE_MESSAGE =
  "Do not keep tokens or account data in browser storage (NFR-33). Keep the value in memory."

export default defineConfig([
  {
    ignores: ["**/dist/", "**/out/", "**/.next/", "**/cdk.out/", "**/coverage/", "**/.turbo/"],
  },
  {
    rules: {
      "no-restricted-imports": ["error", { patterns: BORDER_PATTERNS }],
    },
  },
  {
    files: ["**/*.{ts,tsx,mts,cts}"],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      // No tsconfigRootDir: typescript-eslint takes the folder of this file.
      parserOptions: {
        projectService: true,
      },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector: "TSEnumDeclaration",
          message:
            "Do not write an enum. Use a const object with `as const` and derive the union type.",
        },
      ],
    },
  },
  {
    // A test may need `any` or an enum to build a bad input on purpose.
    files: ["**/*.test.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "no-restricted-syntax": "off",
    },
  },
  {
    files: ["packages/llm/src/**"],
    ignores: ["packages/llm/src/adapters/**"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [...BORDER_PATTERNS, ANTHROPIC_SDK_PATTERN] }],
    },
  },
  {
    files: ["apps/web/**"],
    rules: {
      "no-restricted-globals": [
        "error",
        { name: "localStorage", message: BROWSER_STORAGE_MESSAGE },
        { name: "sessionStorage", message: BROWSER_STORAGE_MESSAGE },
      ],
    },
  },
])
