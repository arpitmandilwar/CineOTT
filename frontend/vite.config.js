import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Sends /api to the backend, so the browser sees one origin and cookies just work
const backend = { target: "http://localhost:5000", changeOrigin: false };
const proxy = { "/api": backend, "/sitemap.xml": backend, "/robots.txt": backend };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy },
  preview: { proxy },
});