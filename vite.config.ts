import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  server: {
    host: "127.0.0.1",
    port: 5173,
  },
  build: {
    target: "es2022",
    assetsInlineLimit: 0,
    // Phaser is a single ~1.2 MB vendor chunk by design. Keeping it isolated lets
    // the app/zod chunks cache separately; the threshold is raised so the vendor
    // chunk does not drown out real regressions in first-party code.
    chunkSizeWarningLimit: 1300,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/phaser")) return "phaser";
          if (id.includes("node_modules/zod")) return "zod";
          return undefined;
        },
      },
    },
  },
});
