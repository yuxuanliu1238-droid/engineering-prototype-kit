import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    // Review packages and single-file bundlers rely on one executable bundle;
    // keep the lazy /compare view in that bundle instead of an optional chunk.
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});
