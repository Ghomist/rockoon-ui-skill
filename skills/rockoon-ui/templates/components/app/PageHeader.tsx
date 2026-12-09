import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * 每个页面顶部统一的标题栏：图标块 + 页面名 + 副标题 + 右侧操作。
 * 新页面一律用它（或用包了它的 ListPage），不要手写 header。
 *
 * 表单类长页面传 `sticky`，滚动时标题栏吸顶（半透明 + 模糊，背景动效透出来）。
 */
export default function PageHeader({
  icon: Icon,
  title,
  subtitle,
  actions,
  sticky,
  className
}: {
  icon?: ComponentType<{ className?: string }>;
  title: ReactNode;
  /** 数量统计、路径、版本号之类的一行小字 */
  subtitle?: ReactNode;
  /** 右侧操作，一般放 <Toolbar> 那套：次要操作是图标按钮，主操作是实心按钮放最右 */
  actions?: ReactNode;
  sticky?: boolean;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "flex shrink-0 items-center gap-3 border-b bg-background/85 px-5 py-3 backdrop-blur-sm",
        sticky && "sticky top-0 z-10",
        className
      )}
    >
      {Icon && (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15 ring-inset">
          <Icon className="size-4.5" />
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <h1 className="truncate text-[15px] leading-tight font-semibold">
          {title}
        </h1>
        {subtitle && (
          <div className="mt-0.5 flex min-w-0 items-center truncate text-xs text-muted-foreground">
            {subtitle}
          </div>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-1.5">{actions}</div>
      )}
    </header>
  );
}
