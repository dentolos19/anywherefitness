import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Alchemy's `Website.Vite` resource injects the Cloudflare Vite plugin, so this config only registers the app's own.
const config = defineConfig({
  server: {
    port: 3000,
    strictPort: true,
    allowedHosts: true,
  },
  build: {
    // Hashed files get their own folder, so `public/_headers` can cache them without touching `public/assets/`.
    assetsDir: "_build",
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [tanstackStart(), viteReact(), tailwindcss()],
});

export default config;
