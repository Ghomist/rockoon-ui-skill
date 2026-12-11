import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppBackground from "@/components/rockoon-ui/AppBackground";
import StatusDot from "@/components/rockoon-ui/StatusDot";

const TOTAL = 25 * 60;
const R = 140;
const LENGTH = 2 * Math.PI * R;

export default function FocusScene() {
  const [left, setLeft] = useState(17 * 60 + 42);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft(n => Math.max(0, n - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <div className="relative h-full overflow-hidden bg-background">
      <AppBackground type="aurora" />
      <div className="stagger relative flex h-full flex-col items-center justify-center gap-8">
        <div className="text-center">
          <p className="text-xs font-medium tracking-[0.2em] text-primary uppercase">
            Focus
          </p>
          <h1 className="mt-1 text-lg font-semibold tracking-tight">
            写完第三章初稿
          </h1>
        </div>

        <div className="relative size-80">
          <svg viewBox="0 0 320 320" className="size-full -rotate-90 fill-none">
            <circle cx={160} cy={160} r={R} strokeWidth={14} className="stroke-primary/10" />
            <circle
              cx={160}
              cy={160}
              r={R}
              strokeWidth={14}
              strokeLinecap="round"
              strokeDasharray={LENGTH}
              strokeDashoffset={LENGTH * (1 - left / TOTAL)}
              className="stroke-primary transition-[stroke-dashoffset] duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <span className="text-6xl font-semibold tracking-tight tabular-nums">
              {mm}:{ss}
            </span>
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              <StatusDot active={running} />
              {running ? "专注中" : "已暂停"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="lg"
            onClick={() => setRunning(v => !v)}
            className="h-12 rounded-xl px-8 text-base shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30"
          >
            {running ? <Pause className="fill-current" /> : <Play className="fill-current" />}
            {running ? "暂停" : "继续"}
          </Button>
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="重新计时"
            className="rounded-xl text-muted-foreground"
            onClick={() => {
              setRunning(false);
              setLeft(TOTAL);
            }}
          >
            <RotateCcw />
          </Button>
        </div>
      </div>
    </div>
  );
}
