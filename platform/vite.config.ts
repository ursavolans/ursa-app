import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// One name per build, the same in the browser and on the server: an open application compares them
// to notice a deployment (#744). A build evaluates this file more than once, so the first name is
// kept in the environment of the process. src/lib/app-version.ts reads it.
const buildName = () => (process.env.URSA_BUILD_NAME ??= Date.now().toString(36));

export default defineConfig(({ command }) => ({
  define: { __APP_VERSION__: JSON.stringify(command === "build" ? buildName() : "dev") },
  server: { port: 3000 },
  resolve: { tsconfigPaths: true },
  // React plugin must run after the TanStack Start plugin
  plugins: [tailwindcss(), tanstackStart(), viteReact()],
}));
