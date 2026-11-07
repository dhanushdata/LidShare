import { cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const output = resolve(root, "dist");

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
cpSync(resolve(root, "frontend"), output, { recursive: true });
cpSync(resolve(root, "branding"), resolve(output, "branding"), {
  recursive: true,
});

console.log("Dashboard exported to dist/");
