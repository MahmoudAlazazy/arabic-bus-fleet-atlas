import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: "/arabic-bus-fleet-atlas/",
  define: { "import.meta.env.VITE_BASE_PATH": JSON.stringify("/arabic-bus-fleet-atlas") },
  plugins: [react(), tailwindcss(), tsconfigPaths()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    // GitHub Pages can cache index.html longer than the hashed chunks. Keep
    // the browser-loaded module names stable so an older cached HTML file
    // cannot point at a chunk that was removed by the next deployment.
    rollupOptions: {
      output: {
        entryFileNames: "assets/[name].js",
        chunkFileNames: "assets/[name].js",
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
});
