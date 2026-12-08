import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("/three/") || id.includes("\\three\\")) {
            return "three-vendor";
          }
          if (
            id.includes("/gsap/") ||
            id.includes("\\gsap\\") ||
            id.includes("/@gsap/react/") ||
            id.includes("\\@gsap\\react\\") ||
            id.includes("/motion/") ||
            id.includes("\\motion\\") ||
            id.includes("/framer-motion/") ||
            id.includes("\\framer-motion\\")
          ) {
            return "motion-vendor";
          }
          if (
            id.includes("/react/") ||
            id.includes("\\react\\") ||
            id.includes("/react-dom/") ||
            id.includes("\\react-dom\\") ||
            id.includes("/react-router") ||
            id.includes("\\react-router")
          ) {
            return "react-vendor";
          }
        },
      },
    },
  },
});
