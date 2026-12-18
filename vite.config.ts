// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";
import { imagetools } from "vite-imagetools";
import { loadEnv, type ConfigEnv } from "vite";
import path from "node:path";
import { apiContractPlugin } from "./scripts/api-contract";

export default (env: ConfigEnv) => {
  // Server secrets stay in process.env; the shared config injects only VITE_* into the client.
  Object.assign(process.env, loadEnv(env.mode, process.cwd(), ""));
  return defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    resolve: {
      alias: [
        { find: "entities/lib/decode.js", replacement: path.resolve("node_modules/entities/lib/decode.js") },
        { find: "entities/lib/encode.js", replacement: path.resolve("node_modules/entities/lib/encode.js") },
        { find: /^entities$/, replacement: path.resolve("node_modules/entities") },
      ],
    },
    plugins: [
      apiContractPlugin(),
      imagetools(),
      VitePWA({
        // Registration happens only in src/lib/pwa.ts (guarded against preview/dev).
        injectRegister: null,
        registerType: "autoUpdate",
        filename: "sw.js",
        manifest: false, // served from public/manifest.webmanifest
        devOptions: { enabled: false },
        workbox: {
          // SSR app: no static index.html fallback; pages always go network-first.
          navigateFallback: null,
          globPatterns: ["**/*.{js,css,woff2,png,svg,ico}"],
          runtimeCaching: [
            {
              urlPattern: ({ request, url }) =>
                request.mode === "navigate" && !url.pathname.startsWith("/~oauth"),
              handler: "NetworkFirst",
              options: { cacheName: "pages", networkTimeoutSeconds: 4 },
            },
          ],
        },
      }),
    ],
  },
  })(env);
};
