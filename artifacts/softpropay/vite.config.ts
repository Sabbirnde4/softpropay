import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/tanstack/vite";

const port = Number(process.env.PORT ?? 5173);
const basePath = process.env.BASE_PATH ?? "/";

export default defineConfig(({ command }) => ({
  base: basePath,
  server: { host: "0.0.0.0", port, strictPort: true, allowedHosts: true },
  preview: { host: "0.0.0.0", port, allowedHosts: true },
  resolve: { dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-start"] },
  plugins: [
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tailwindcss(),
    mcpPlugin(),
    tanstackStart({ client: { entry: "client" }, server: { entry: "server" } }),
    ...(command === "build" ? [nitro({ preset: "node-server" } as never)] : []),
    viteReact(),
  ],
  build: {
    minify: "esbuild",
    cssMinify: true,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes("node_modules")) {
            if (id.includes("react-dom") || id.includes("/react/")) return "react";
            if (id.includes("@tanstack")) return "tanstack";
          }
        },
      },
    },
  },
  esbuild: { drop: ["console", "debugger"], legalComments: "none" },
}));
