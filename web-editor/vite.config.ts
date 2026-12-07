import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { fileURLToPath } from "node:url";

// relative base, so the build works on GitHub Pages under /<repo>/
export default defineConfig({
  base: "./",
  plugins: [svelte()],
  resolve: {
    alias: {
      $schema: fileURLToPath(new URL("../schema", import.meta.url)),
      // textures of the wiki (tools/generate_wiki_assets.py), shared so both look alike
      $mc: fileURLToPath(new URL("../pages/docs/assets/mc", import.meta.url)),
    },
  },
  server: {
    fs: { allow: [".."] },
  },
  // the worker bundle has its own plugin pipeline: without svelte() runes in imported .svelte.ts modules stay uncompiled
  worker: { format: "es", plugins: () => [svelte()] },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
