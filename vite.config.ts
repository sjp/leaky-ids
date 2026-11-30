/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from "vite";
import preact from "@preact/preset-vite";

// Vite 8.4 tags each dynamic import's preload placeholder with a hash
// (`__VITE_PRELOAD__<hash>`), but vite-prerender-plugin only stubs the bare
// `__VITE_PRELOAD__` global, so prerendering throws a ReferenceError. Stub
// every marker found in the bundle before the prerender step runs. Remove once
// vite-prerender-plugin handles hashed markers.
const stubPreloadMarkers = (): Plugin => ({
  name: "stub-vite-preload-markers",
  enforce: "pre",
  apply: "build",
  generateBundle(_opts, bundle) {
    for (const chunk of Object.values(bundle)) {
      if (chunk.type !== "chunk") {
        continue;
      }
      for (const [marker] of chunk.code.matchAll(/__VITE_PRELOAD__[\da-f]{32}/gu)) {
        (globalThis as Record<string, unknown>)[marker] = [];
      }
    }
  },
});

// https://vite.dev/config/
export default defineConfig({
  base: "/leaky-ids/",
  plugins: [
    stubPreloadMarkers(),
    preact({
      prerender: {
        enabled: true,
        renderTarget: "#app",
      },
    }),
  ],
  css: { preprocessorOptions: { scss: { quietDeps: true } } },
  test: {
    coverage: {
      include: ["src/**"],
      exclude: ["src/__tests__/**"],
    },
  },
});
