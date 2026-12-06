import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// 모델 서버(7860)로 가는 요청을 웹 화면 주소로 함께 받아서 넘겨줌
// → 링크(터널) 하나로 화면과 모델을 같이 열 수 있음
const allowedHosts = [".trycloudflare.com", ".lhr.life", ".localhost.run"]; // 공유 링크(터널) 주소 허용
const isTunnel = (host = "") => allowedHosts.some((h) => host.split(":")[0].endsWith(h));
const proxy = Object.fromEntries(
  ["/gradio_api", "/config"].map((p) => [p, {
    target: "http://127.0.0.1:7860",
    // 터널은 https 로 받지만 맥에는 http 로 넘겨줌 → 모델 서버가 https 주소로 답하도록 알려 줌
    configure: (px: { on: (e: "proxyReq", f: (req: { setHeader: (k: string, v: string) => void }, r: { headers: { host?: string } }) => void) => void }) =>
      px.on("proxyReq", (req, r) => { if (isTunnel(r.headers.host)) req.setHeader("x-forwarded-proto", "https"); }),
  }]),
);

// base "./" : GitHub Pages 하위 주소(/logic-tutor-web/)에서도 파일 경로가 맞도록
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: { port: 5173, proxy, allowedHosts },
  preview: { port: 4173, proxy, allowedHosts },
});
