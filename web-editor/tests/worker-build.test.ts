import { describe, expect, it } from "vitest";
import { build } from "vite";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

describe("production build", () => {
  // The worker is bundled by its own plugin pipeline. Without the Svelte plugin there, runes of imported
  // .svelte.ts modules stayed in the bundle and the export failed with "$state is not defined" (only in the build).
  it("builds an export worker that loads", async () => {
    const outDir = await mkdtemp(join(tmpdir(), "editor-build-"));
    const scope = globalThis as { self?: unknown };
    try {
      await build({ root: fileURLToPath(new URL("..", import.meta.url)), logLevel: "silent", build: { outDir, emptyOutDir: true } });
      const worker = (await readdir(join(outDir, "assets"))).find((file) => /^export\.worker-.*\.js$/.test(file));
      expect(worker).toBeDefined();
      scope.self = globalThis;
      await import(/* @vite-ignore */ pathToFileURL(join(outDir, "assets", worker!)).href);
      expect(typeof (globalThis as { onmessage?: unknown }).onmessage).toBe("function");
    } finally {
      delete scope.self;
      delete (globalThis as { onmessage?: unknown }).onmessage;
      await rm(outDir, { recursive: true, force: true });
    }
  }, 120_000);
});
