import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
  server: {
    cors: {
      origin: ["http://localhost:4000", "http://127.0.0.1:4000"],
      credentials: true,
    },
    proxy: {
      "/api/v1/gharbanau": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
});
