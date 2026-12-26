import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // 组件源码里写的是装进项目以后的路径
    alias: { "@/components/ui": resolve(import.meta.dirname, "../../registry/web/ui") },
  },
  // 5180 是管理后台的展示应用
  server: { port: 5190, strictPort: true },
});
