import { defineConfig } from "vite";

// The shell is built as one ES module (plus its CSS) into uxa/web/app/, which is committed:
// the FastAPI server serves it from /static/app/ and never needs Node at runtime.
export default defineConfig({
  build: {
    outDir: "../uxa/web/app",
    emptyOutDir: true,
    target: "es2022",
    lib: { entry: "src/main.ts", formats: ["es"], fileName: () => "shell.js", cssFileName: "shell" },
    rollupOptions: { output: { inlineDynamicImports: true } },
    minify: true,
    sourcemap: false,
  },
});
