import { defineConfig, transformWithEsbuild, type Plugin } from "vite";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// The theme and typeface scripts have to run before the page first draws, so
// they can't be modules (modules run after parsing). They're written in
// TypeScript and inlined, compiled, as the first scripts in each page's
// <head>, each applying the last choice remembered on this machine.
const HEAD_SCRIPTS = ["ui/src/theme.ts", "ui/src/font.ts"];
function inlineHeadScripts(): Plugin {
  const files = HEAD_SCRIPTS.map((rel) => resolve(__dirname, rel));
  return {
    name: "inline-head-scripts",
    async transformIndexHtml() {
      const scripts = await Promise.all(files.map(async (file) => {
        const { code } = await transformWithEsbuild(readFileSync(file, "utf8"), file, { format: "iife", minify: true, target: "es2022" });
        return { tag: "script" as const, children: code, injectTo: "head-prepend" as const };
      }));
      return scripts;
    },
  };
}

// The UI lives in ui/; Tauri loads the built pages from dist/.
export default defineConfig({
  root: "ui",
  base: "./",
  clearScreen: false,
  plugins: [inlineHeadScripts()],
  server: { port: 5179, strictPort: true, host: "127.0.0.1" },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    target: "es2022",
    rollupOptions: {
      input: { main: resolve(__dirname, "ui/index.html"), download: resolve(__dirname, "ui/download.html") },
    },
  },
});
