import { defineConfig } from "cf/config";

// One complete config per mode; the Worker name differs, so test and prod are separate Workers.
export default defineConfig(({ mode }) => ({
  worker: {
    name: mode === "prod" ? "todo-api" : "todo-api-test",
    entrypoint: "src/index.js",
    compatibilityDate: "2026-01-01",
  },
}));
