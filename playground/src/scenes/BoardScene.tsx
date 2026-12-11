import { useState } from "react";
import { CalendarDays, MessageSquare, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppBackground from "@/components/rockoon-ui/AppBackground";
import SlidingIndicator from "@/components/rockoon-ui/SlidingIndicator";
import { useCountUp } from "@/lib/rockoon-ui/count-up";
import { cn } from "@/lib/utils";

interface Card {
  title: string;
  tag: string;
  due: string;
  notes: number;
  urgent?: boolean;
}

const SPRINTS: Record<string, Record<"todo" | "doing" | "done", Card[]>> = {
  本周: {
    todo: [
      { title: "整理访谈记录", tag: "研究", due: "12-14", notes: 2 },
      { title: "支付失败的重试文案", tag: "文案", due: "12-12", notes: 5, urgent: true },
      { title: "空状态插画", tag: "设计", due: "12-16", notes: 0 }
    ],
    doing: [
      { title: "订单列表筛选", tag: "前端", due: "12-13", notes: 8 },
      { title: "导出为表格", tag: "后端", due: "12-15", notes: 1 }
    ],
    done: [
      { title: "登录页改版", tag: "设计", due: "12-09", notes: 12 },
      { title: "埋点核对", tag: "数据", due: "12-08", notes: 3 }
    ]
  },
  下周: {
    todo: [
      { title: "权限分组", tag: "后端", due: "12-19", notes: 0 },
      { title: "移动端适配", tag: "前端", due: "12-20", notes: 4 }
    ],
    doing: [],
    done: []
  }
};

const COLUMNS = [
  { key: "todo", label: "待处理", dot: "bg-muted-foreground/40" },
  { key: "doing", label: "进行中", dot: "bg-primary" },
  { key: "done", label: "已完成", dot: "bg-success" }
] as const;

export default function BoardScene() {
  const [sprint, setSprint] = useState("本周");
  const board = SPRINTS[sprint];
  const total = COLUMNS.reduce((n, c) => n + board[c.key].length, 0);
  const percent = useCountUp(Math.round((board.done.length / total) * 100));

  return (
    <div className="relative h-full bg-background">
      <AppBackground type="dots" />
      <div className="relative flex h-full flex-col overflow-y-auto">
        <div className="relative shrink-0 overflow-hidden border-b">
          {/* 主色从一角晕开，给页面一个重点 */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_160%_at_100%_0%,color-mix(in_oklab,var(--primary)_22%,transparent),transparent_60%)]"
          />
          <div className="relative mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-8 pt-10 pb-6">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] text-primary uppercase">
                Sprint 24
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight">
                商家后台改版
              </h1>
              <div className="relative mt-5 inline-flex rounded-lg bg-muted p-1">
                <SlidingIndicator
                  activeKey={sprint}
                  className="bg-card shadow-xs"
                />
                {Object.keys(SPRINTS).map(name => (
                  <button
                    key={name}
                    type="button"
                    data-active={name === sprint}
                    onClick={() => setSprint(name)}
                    className={cn(
                      "relative h-7 cursor-pointer rounded-md px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      name === sprint
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-end gap-8">
              <div>
                <p className="text-xs text-muted-foreground">完成度</p>
                <p className="text-3xl font-semibold tracking-tight tabular-nums">
                  {percent}
                  <span className="text-base font-normal text-muted-foreground">
                    {" "}
                    %
                  </span>
                </p>
              </div>
              <Button
                size="lg"
                className="rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30"
              >
                <Plus />
                新任务
              </Button>
            </div>
          </div>
        </div>

        <div
          key={sprint}
          className="route-enter mx-auto grid w-full max-w-6xl gap-6 px-8 py-6 md:grid-cols-3"
        >
          {COLUMNS.map(col => (
            <section key={col.key}>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-medium">
                <span className={cn("size-2 rounded-full", col.dot)} />
                {col.label}
                <span className="text-xs text-muted-foreground tabular-nums">
                  {board[col.key].length}
                </span>
              </h2>
              <div className="stagger flex flex-col gap-3">
                {board[col.key].map(card => (
                  <button
                    key={card.title}
                    type="button"
                    className="group cursor-pointer rounded-xl border bg-card p-4 text-left shadow-xs transition-[border-color,box-shadow,background-color] duration-150 outline-none hover:border-primary/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                      {card.tag}
                    </span>
                    <span
                      className={cn(
                        "mt-2.5 block text-sm font-medium",
                        col.key === "done" && "text-muted-foreground"
                      )}
                    >
                      {card.title}
                    </span>
                    <span className="mt-3 flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
                      <span
                        className={cn(
                          "flex items-center gap-1",
                          card.urgent && "text-destructive"
                        )}
                      >
                        <CalendarDays className="size-3.5" />
                        {card.due}
                      </span>
                      {card.notes > 0 && (
                        <span className="flex items-center gap-1">
                          <MessageSquare className="size-3.5" />
                          {card.notes}
                        </span>
                      )}
                    </span>
                  </button>
                ))}
                {board[col.key].length === 0 && (
                  <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-10 text-xs text-muted-foreground">
                    <Sparkles className="size-4" />
                    还没有任务
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
