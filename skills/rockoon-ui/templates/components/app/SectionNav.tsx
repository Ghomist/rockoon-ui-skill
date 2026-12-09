import type { ComponentType, ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface SectionNavItem {
  id: string;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  badge?: ReactNode;
}

/**
 * 长表单页左侧的目录：当前节高亮 + 左侧主色竖条（和侧栏选中态一致）。
 * 配 useScrollSpy + scrollToSection 使用：
 *
 * ```tsx
 * const active = useScrollSpy(items.map(i => i.id), scrollRef);
 * <SectionNav items={items} activeId={active} onSelect={scrollToSection} />
 * ```
 */
export default function SectionNav({
  items,
  activeId,
  onSelect,
  className
}: {
  items: SectionNavItem[];
  activeId: string | undefined;
  onSelect: (id: string) => void;
  className?: string;
}) {
  return (
    <nav className={cn("flex flex-col gap-0.5 p-2", className)}>
      {items.map(item => {
        const Icon = item.icon;
        const active = activeId === item.id;
        return (
          <Button
            key={item.id}
            variant="ghost"
            size="sm"
            aria-current={active ? "location" : undefined}
            className={cn(
              "relative h-8 justify-start gap-2 font-normal text-muted-foreground hover:text-foreground",
              active &&
                "bg-accent font-medium text-accent-foreground before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-full before:bg-primary [&_svg]:text-primary"
            )}
            onClick={() => onSelect(item.id)}
          >
            {Icon && <Icon className="size-4 shrink-0" />}
            <span className="truncate">{item.label}</span>
            {item.badge && (
              <Badge variant="outline" className="ml-auto shrink-0 text-[10px]">
                {item.badge}
              </Badge>
            )}
          </Button>
        );
      })}
    </nav>
  );
}
