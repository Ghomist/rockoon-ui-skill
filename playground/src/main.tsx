import "./index.css";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import App from "./App";
import { setPref } from "@/stores/pref";

// 演示用：?scene=board&theme=dark&accent=rose 直接打开指定状态（launcher 场景还支持 ?route=/library）
const q = new URLSearchParams(location.search);
if (q.get("route")) setPref({ route: q.get("route")! });
const theme = q.get("theme");
if (theme === "light" || theme === "dark" || theme === "auto") setPref({ theme });
const accent = q.get("accent");
if (accent) setPref({ accent: accent as never });

// 桌面应用手感：屏蔽 WebView 的右键菜单（开发时可以去掉这行方便调试）
document.addEventListener("contextmenu", e => {
  if (!import.meta.env.DEV) e.preventDefault();
});

// 桌面应用没有地址栏：MemoryRouter，当前路由存进偏好、启动时恢复
createRoot(document.getElementById("root")!).render(
  <MemoryRouter>
    <App />
  </MemoryRouter>
);
