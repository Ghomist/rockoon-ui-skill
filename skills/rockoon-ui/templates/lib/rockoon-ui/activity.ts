import { useSyncExternalStore } from "react";

/*
 * 窗口 / 标签页在不在前台。没人看的时候背景动效停掉，几乎不占 CPU / GPU。
 *
 * - `<html data-idle>` 给 CSS 用：rockoon-ui.css 据此暂停背景漂移和 .ambient；
 * - `useWindowActive()` 给 JS 驱动的动效（canvas、定时器、rAF）用，不在前台就停掉或卸掉。
 */
let active = true;
const listeners = new Set<() => void>();

export function useWindowActive(): boolean {
  return useSyncExternalStore(
    cb => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => active,
    () => true
  );
}

/** 在根组件里调一次：`useEffect(() => watchWindowActivity(), [])` */
export function watchWindowActivity(): () => void {
  let timer = 0;
  const set = (next: boolean) => {
    document.documentElement.toggleAttribute("data-idle", !next);
    if (next === active) return;
    active = next;
    listeners.forEach(fn => fn());
  };
  const update = () => {
    // 焦点挪进页面里的 iframe 时 window 也会 blur，等一拍再用 hasFocus 判断
    window.clearTimeout(timer);
    timer = window.setTimeout(
      () => set(document.visibilityState === "visible" && document.hasFocus()),
      0
    );
  };
  window.addEventListener("focus", update);
  window.addEventListener("blur", update);
  document.addEventListener("visibilitychange", update);
  update();
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("focus", update);
    window.removeEventListener("blur", update);
    document.removeEventListener("visibilitychange", update);
    set(true);
  };
}
