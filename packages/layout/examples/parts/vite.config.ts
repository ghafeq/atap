import { defineConfig } from "vite";

/** The sample reads the token files of the packages next to this one. */
export default defineConfig({
  server: { host: "127.0.0.1", fs: { allow: ["../../.."] } },
});
