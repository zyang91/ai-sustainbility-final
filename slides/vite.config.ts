import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" so the built deck works from any folder, including GitHub Pages.
// Two pages: index.html is the full deck, pitch.html the ten-minute version.
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: { port: 8521 },
  build: { rollupOptions: { input: ["index.html", "pitch.html"] } },
});
