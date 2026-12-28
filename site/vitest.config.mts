import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Même alias que tsconfig.json : sans lui, les tests qui importent « @/… » ne se chargent pas.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
