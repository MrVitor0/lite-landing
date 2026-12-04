import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // "server-only" lanca erro fora do bundle do servidor do Next; nos testes e so um marcador.
      "server-only": fileURLToPath(new URL("./tests/server-only-stub.ts", import.meta.url)),
    },
  },
  test: { include: ["tests/**/*.test.ts", ...(process.argv.some((a) => a.endsWith(".live.ts")) ? ["tests/**/*.live.ts"] : [])], environment: "node" },
});
