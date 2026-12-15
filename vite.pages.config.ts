import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import tailwindcss from "@tailwindcss/vite";

// GitHub Pages serves the app from a project path; a standalone host (Vercel,
// Render) serves it from the root, so the build must not hard-code the path.
const standalone =
  Boolean(process.env.VERCEL) || Boolean(process.env.RENDER) || process.env.BASE_PATH === "/";
const base = standalone ? "/" : "/arabic-bus-fleet-atlas/";

export default defineConfig({
  base,
  define: {
    "import.meta.env.VITE_STATIC_SHELL": JSON.stringify("1"), "import.meta.env.VITE_BASE_PATH": JSON.stringify(base === "/" ? "" : "/arabic-bus-fleet-atlas") },
  plugins: [react(), tailwindcss(), tsconfigPaths()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
