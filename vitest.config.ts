import { configDefaults, defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    // The external integration suite talks to the deployed API, so it is not
    // part of the default run: `npm test` must pass with no network and no
    // credentials. It has its own config and its own script (test:external).
    exclude: [...configDefaults.exclude, "src/lib/fleet-api.test.ts"],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
