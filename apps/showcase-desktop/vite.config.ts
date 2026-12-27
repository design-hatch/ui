import tailwindcss from "@tailwindcss/vite";
import { uiPaths } from "@ui/registry-builder/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [uiPaths("desktop"), react(), tailwindcss()],
  // 5180、5190 给了管理后台和网站
  server: { port: 5200, strictPort: true },
});
