import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import tailwindcss from "@tailwindcss/vite";

const base = process.env.VERCEL ? "/" : "/arabic-bus-fleet-atlas/";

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
