import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" : GitHub Pages 하위 주소(/logic-tutor-web/)에서도 파일 경로가 맞도록
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: { port: 5173 },
});
