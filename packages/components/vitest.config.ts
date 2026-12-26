import { defineConfig } from "vitest/config";

/** One React for all packages: NumberInput uses Roll from the motion package, which has its own copy for its tests. */
export default defineConfig({ resolve: { dedupe: ["react", "react-dom"] }, test: { include: ["**/*.test.tsx"], exclude: ["node_modules/**"] } });
