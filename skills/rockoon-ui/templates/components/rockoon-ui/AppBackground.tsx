import { lazy, Suspense, type ComponentType } from "react";
import { useWindowActive } from "@/lib/rockoon-ui/activity";

/** 每种背景单独按需加载：只下载选中的那一种（重的背景别让所有人都付这份体积） */
const named = <K extends string>(
  load: () => Promise<Record<K, ComponentType<any>>>,
  name: K
) => lazy(() => load().then(m => ({ default: m[name] })));

const patterns = () => import("./patterns");

/** 背景登记表：key 存进偏好。新增背景在这里加一行 */
export const BACKGROUNDS = {
  none: null,
  aurora: named(patterns, "AuroraBackground"),
  isometric: named(patterns, "IsometricBackground"),
  dots: named(patterns, "DotsBackground")
} satisfies Record<string, ComponentType<any> | null>;

export type BackgroundId = keyof typeof BACKGROUNDS;

/**
 * 靠 JS（canvas 帧循环 / 定时器）驱动的背景：CSS 暂停不了，窗口不在前台时直接卸掉，
 * 回到前台再淡入。纯 CSS / 静态的不用登记（由 <html data-idle> 暂停）。
 */
const SCRIPTED = new Set<BackgroundId>([]);

/**
 * 氛围背景层。放进任意 `relative` 容器的最底下（全屏、某个面板、登录页的一侧都行），
 * 前景用半透明底色（如 bg-background/70、bg-card/92）让它隐约透出来。
 * 尽量别放在会随切页重挂载、随内容变高的元素里。
 */
export default function AppBackground({ type }: { type: BackgroundId }) {
  const active = useWindowActive();
  const scripted = SCRIPTED.has(type);
  const Background = BACKGROUNDS[type] ?? null;

  // 按类型换 key：切背景、刚启动时慢慢淡进来，而不是一帧冒出来。
  // contain-strict + 独立合成层：背景重绘不波及前面的内容，前面滚动也不让背景重绘。
  return (
    <div
      aria-hidden
      key={scripted ? `${type}:${active}` : type}
      className="pointer-events-none absolute inset-0 animate-in overflow-hidden contain-strict duration-1000 ease-out fade-in-0 [transform:translateZ(0)]"
    >
      {Background && (active || !scripted) && (
        <Suspense fallback={null}>
          <Background />
        </Suspense>
      )}
    </div>
  );
}
