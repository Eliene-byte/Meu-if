import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    allowedHosts: true,
    hmr: { protocol: "ws", host: "0.0.0.0", port: 5173, clientPort: 443 },
    // browser only ever uses the relative path /api — proxied to the API server
    proxy: {
      "/api": { target: "http://127.0.0.1:8787", changeOrigin: true },
    },
  },
  preview: { host: "0.0.0.0", port: 4173, allowedHosts: true },
});
