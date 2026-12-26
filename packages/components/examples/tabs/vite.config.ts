import { defineConfig } from "vite";

/** The sample reads the token files of the packages next to this one, and serves /icons.svg from the icon package. */
export default defineConfig({
  publicDir: "../../../icon",
  server: { host: "127.0.0.1", fs: { allow: ["../../.."] } },
});
