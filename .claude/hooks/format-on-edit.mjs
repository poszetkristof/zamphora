import { spawnSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

// Runs Prettier on a file Claude just wrote, so a style slip never reaches format:check.
const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()
const input = JSON.parse(readFileSync(0, "utf8"))
const file = input.tool_input?.file_path

// Only files in this repo: another repo has its own style.
const relative = file ? path.relative(root, path.resolve(file)) : ".."
if (relative.startsWith("..") || path.isAbsolute(relative) || !existsSync(file)) process.exit(0)

const prettier = path.join(root, "node_modules", "prettier", "bin", "prettier.cjs")
const result = spawnSync(process.execPath, [prettier, "--write", "--ignore-unknown", file], {
  cwd: root,
  encoding: "utf8",
})
if (result.status !== 0) process.stderr.write(result.stderr)
