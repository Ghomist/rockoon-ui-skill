import { useEffect, useState, type ReactNode } from "react";
import { Copy, Minus, Square, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { inTauri, isMac } from "@/lib/rockoon-ui/platform";

/**
 * 自定义标题栏（tauri.conf.json 里窗口 `decorations: false`）。
 *
 * - 除了按钮 / 下拉，其余区域都带 `data-tauri-drag-region`，按住即可拖动窗口。
 *   注意 drag region 不会继承：每一层容器都要自己带上这个属性。
 * - `items-stretch`：右侧窗口按钮靠它撑满整条 header。
 * - macOS 用系统红绿灯（tauri.macos.conf.json 设 `titleBarStyle: "Overlay"` +
 *   `hiddenTitle: true`），左侧让出 ~84px，不画自己的窗口按钮。
 * - Tauri capabilities 需要 `core:window:allow-start-dragging`、`allow-minimize`、
 *   `allow-toggle-maximize`、`allow-close`、`allow-is-maximized`。
 */
export default function TitleBar({
  brand,
  center,
  actions,
  className
}: {
  /** 左侧：logo + 名字 + 版本，一般用 <AppBrand /> */
  brand?: ReactNode;
  /** 中间（通常留空当拖拽区，或放搜索框） */
  center?: ReactNode;
  /** 右侧窗口按钮之前的操作（配置切换、用户头像…） */
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header
      data-tauri-drag-region
      className={cn(
        "relative z-20 flex h-12 shrink-0 items-stretch gap-4 border-b bg-sidebar/85 pr-2 backdrop-blur-sm",
        isMac ? "pl-21" : "pl-3.5",
        className
      )}
    >
      <div data-tauri-drag-region className="flex items-center gap-2.5">
        {brand}
      </div>
      <div
        data-tauri-drag-region
        className="flex flex-1 items-center justify-center"
      >
        {center}
      </div>
      <div data-tauri-drag-region className="flex items-center gap-2">
        {actions}
        {!isMac && actions && (
          <span className="pointer-events-none mx-1 h-5 w-px bg-border" />
        )}
        {!isMac && <WindowControls />}
      </div>
    </header>
  );
}

/** 标题栏左侧的 logo + 应用名 + 版本号。全部 pointer-events-none，不挡拖拽 */
export function AppBrand({
  logo,
  name,
  version
}: {
  logo: ReactNode;
  name: string;
  version?: string;
}) {
  return (
    <>
      <span className="pointer-events-none flex size-7 items-center justify-center rounded-lg border bg-background shadow-xs [&_img]:size-5 [&_svg]:size-4">
        {logo}
      </span>
      <span className="pointer-events-none text-[15px] font-semibold tracking-tight">
        {name}
      </span>
      {version && (
        <span className="pointer-events-none rounded-full border px-1.5 py-px font-mono text-[10px] text-muted-foreground">
          v{version}
        </span>
      )}
    </>
  );
}

/**
 * 最小化 / 最大化-还原 / 关闭。和 header 里其它图标按钮同一套样式（ghost + icon-sm），
 * 只有关闭按钮悬停变红（Windows 惯例）。不在 Tauri 里（浏览器预览）时不渲染。
 */
export function WindowControls() {
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    if (!inTauri) return;
    let unlisten: (() => void) | undefined;
    let disposed = false;
    void (async () => {
      const { getCurrentWindow } = await import("@tauri-apps/api/window");
      const win = getCurrentWindow();
      setMaximized(await win.isMaximized());
      const off = await win.onResized(async () =>
        setMaximized(await win.isMaximized())
      );
      if (disposed) off();
      else unlisten = off;
    })();
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);

  if (!inTauri) return null;

  const call = (fn: "minimize" | "toggleMaximize" | "close") => async () => {
    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    await getCurrentWindow()[fn]();
  };

  const base = "cursor-pointer text-muted-foreground";
  return (
    <div className="flex shrink-0 items-center gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        className={base}
        aria-label="Minimize"
        onClick={call("minimize")}
      >
        <Minus />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className={base}
        aria-label={maximized ? "Restore" : "Maximize"}
        onClick={call("toggleMaximize")}
      >
        {maximized ? <Copy className="size-3.5" /> : <Square className="size-3.5" />}
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className={cn(base, "hover:bg-red-600 hover:text-white dark:hover:bg-red-600")}
        aria-label="Close"
        onClick={call("close")}
      >
        <X />
      </Button>
    </div>
  );
}
