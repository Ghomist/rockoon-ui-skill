import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode
} from "react";
import { cn } from "@/lib/utils";

/**
 * 选中态底块：量出父元素里 `[data-active="true"]` 那一项的位置，切换时从旧位置滑过去。
 * 横向（标签、分段控件）、纵向（导航、列表）都能用。
 *
 * 直接放进父元素里。父元素要 `relative`，各项也要 `relative`（才会叠在底块上面）：
 * ```tsx
 * <div className="relative flex">
 *   <SlidingIndicator activeKey={tab} className="rounded-md bg-accent" />
 *   {tabs.map(t => <button key={t} data-active={t === tab} className="relative ...">{t}</button>)}
 * </div>
 * ```
 */
export default function SlidingIndicator({
  activeKey,
  className,
  children
}: {
  /** 选中项变化、或项的数量变化时跟着变的值 */
  activeKey: string | number;
  /** 底块外观，默认淡主色圆角块 */
  className?: string;
  /** 底块里的装饰，比如左侧竖条 */
  children?: ReactNode;
}) {
  const [style, setStyle] = useState<CSSProperties>({ opacity: 0 });
  const self = useRef<HTMLSpanElement>(null);
  const ready = useRef(false);

  useLayoutEffect(() => {
    // 用自己的 parentElement，不用父组件传 ref：首次执行时父元素的 ref 还没挂上
    const box = self.current?.parentElement;
    if (!box) return;
    const measure = () => {
      const el = box.querySelector<HTMLElement>('[data-active="true"]');
      if (!el || !el.offsetParent) {
        setStyle(prev => ({ ...prev, opacity: 0 }));
        return;
      }
      setStyle({
        opacity: 1,
        width: el.offsetWidth,
        height: el.offsetHeight,
        transform: `translate(${el.offsetLeft}px, ${el.offsetTop}px)`,
        // 第一次直接就位，别从角落飞过来
        transition: ready.current ? undefined : "none"
      });
    };
    measure();
    const raf = requestAnimationFrame(() => (ready.current = true));
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    for (const child of Array.from(box.children)) ro.observe(child);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [activeKey]);

  return (
    <span
      ref={self}
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-0 left-0 rounded-md bg-accent transition-[transform,width,height,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        className
      )}
      style={style}
    >
      {children}
    </span>
  );
}
