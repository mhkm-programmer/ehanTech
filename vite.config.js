import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Keep large libraries in their own cacheable chunks.
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          motion: ["framer-motion"],
          slider: ["react-slick", "slick-carousel"],
          icons: ["react-icons"],
        },
      },
    },
  },
});
