import { defineConfig } from "vite";

// The shell is built as ES modules (entry shell.js + lazy view chunks + shell.css) into uxa/web/app/,
// which is committed: the FastAPI server serves it from /static/app/ and never needs Node at runtime.
export default defineConfig({
  base: "/static/app/",
  build: {
    outDir: "../uxa/web/app",
    emptyOutDir: true,
    target: "es2022",
    cssCodeSplit: false,
    rollupOptions: {
      input: "src/main.ts",
      output: {
        format: "es",
        entryFileNames: "shell.js",
        chunkFileNames: "chunks/[name]-[hash].js",
        assetFileNames: (info) => (info.names?.[0]?.endsWith(".css") ? "shell.css" : "assets/[name]-[hash][extname]"),
      },
    },
    minify: true,
    sourcemap: false,
  },
});
