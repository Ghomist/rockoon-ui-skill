import { lazy, Suspense, useEffect } from "react";
import { useAccent, useDarkMode } from "@/lib/rockoon-ui/theme";
import { watchWindowActivity } from "@/lib/rockoon-ui/activity";
import { usePref } from "@/stores/pref";

/*
 * 三个布局完全不同的场景，共用同一套 rockoon-ui 风格：
 *   launcher  侧栏 + 列表 + 表单（最接近 Rockoon 本体）
 *   board     顶栏标签 + 看板
 *   focus     没有卡片、没有导航，居中一个计时器
 * 它们是「风格怎么落到不同业务上」的例子，不是布局模板。
 */
const SCENES = {
  launcher: lazy(() => import("@/scenes/launcher/LauncherScene")),
  board: lazy(() => import("@/scenes/BoardScene")),
  focus: lazy(() => import("@/scenes/FocusScene"))
};

export default function App() {
  useDarkMode(usePref(s => s.theme));
  useAccent(usePref(s => s.accent));
  useEffect(() => watchWindowActivity(), []);

  const name = new URLSearchParams(location.search).get("scene") ?? "launcher";
  const Scene = SCENES[name as keyof typeof SCENES] ?? SCENES.launcher;
  return (
    <Suspense fallback={null}>
      <Scene />
    </Suspense>
  );
}
