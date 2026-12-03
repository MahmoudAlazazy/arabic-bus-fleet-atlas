import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: "/arabic-bus-fleet-atlas/",
  define: { "import.meta.env.VITE_BASE_PATH": JSON.stringify("/arabic-bus-fleet-atlas") },
  plugins: [react(), tailwindcss(), tsconfigPaths()],
  build: { outDir: "dist", emptyOutDir: true },
});
