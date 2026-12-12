import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./theme.css";
const queryClient = new QueryClient();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <div className="hatch-space-root" data-generated-space-root="">
        <App />
      </div>
    </QueryClientProvider>
  </StrictMode>,
);

// PWA: offline shell (production only; /api is never cached).
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
// iPhone Safari has no install prompt API: show a one-time, dismissible
// hint explaining 分享 → 添加到主屏幕 when not already standalone.
(function iosInstallHint() {
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua);
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as any).standalone === true;
  if (!isIOS || standalone || localStorage.getItem("pwa-hint-dismissed")) return;
  const bar = document.createElement("div");
  bar.style.cssText =
    "position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:9999;" +
    "background:#111b2b;color:#edf3fa;border:1px solid rgba(150,185,225,.25);border-radius:16px;" +
    "padding:12px 14px;font:14px/1.5 -apple-system,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,.45)";
  bar.innerHTML =
    "添加到主屏幕，像 App 一样使用：点 Safari 底部「分享」→「添加到主屏幕」。" +
    '<button style="float:right;background:none;border:none;color:#93c7ee;font-size:14px;padding:0 0 0 12px">知道了</button>';
  bar.querySelector("button")!.addEventListener("click", () => {
    localStorage.setItem("pwa-hint-dismissed", "1");
    bar.remove();
  });
  window.addEventListener("load", () => setTimeout(() => document.body.appendChild(bar), 1500));
})();
