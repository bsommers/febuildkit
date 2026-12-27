import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

const root = resolve(__dirname, "../..");

export default defineConfig({
  plugins: [react()],
  root: __dirname,
  base: "./",
  resolve: {
    alias: [
      {
        find: "@bsommers/framekit/styles.css",
        replacement: resolve(root, "src/styles.css"),
      },
      {
        find: "@bsommers/framekit/react",
        replacement: resolve(root, "src/react/index.ts"),
      },
      {
        find: /^@bsommers\/framekit$/,
        replacement: resolve(root, "src/core/index.ts"),
      },
    ],
  },
  build: {
    outDir: resolve(root, "docs/gallery"),
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    strictPort: true,
  },
});
