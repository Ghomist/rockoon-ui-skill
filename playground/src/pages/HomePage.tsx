import { useState } from "react";
import { Clock, Gamepad2, Home, Languages, Monitor, Play, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import PageHeader from "@/components/app/PageHeader";
import { StatTile, Tile, TileGrid } from "@/components/app/Tile";
import { message } from "@/lib/rockoon-ui/feedback";

export default function HomePage() {
  const [fullscreen, setFullscreen] = useState(true);
  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        icon={Home}
        title="首页"
        subtitle="Tile / StatTile / TileGrid 示例"
        sticky
        actions={
          <Button size="sm" onClick={() => message.success("已启动")}>
            <Play />
            启动
          </Button>
        }
      />
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-5 lg:p-6">
        <div className="stagger grid gap-3 sm:grid-cols-3">
          <StatTile icon={<Clock />} label="累计时长" value="12:34:56" hint="本周 +2h" />
          <StatTile icon={<Gamepad2 />} label="已装内容" value="128" />
          <StatTile icon={<Sparkles />} label="可更新" value="3" hint="点资源库查看" />
        </div>
        <TileGrid title="快速设置">
          <Tile icon={<Monitor />} label="全屏" desc="下次启动生效">
            <Switch checked={fullscreen} onCheckedChange={setFullscreen} />
          </Tile>
          <Tile icon={<Languages />} label="语言包" desc="未安装">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const t = message.loading("下载中 0%");
                let p = 0;
                const id = setInterval(() => {
                  p += 25;
                  if (p >= 100) {
                    clearInterval(id);
                    t.destroy();
                    message.success("语言包已安装");
                  } else t.update(`下载中 ${p}%`);
                }, 400);
              }}
            >
              安装
            </Button>
          </Tile>
          <Tile
            icon={<Sparkles />}
            label="整块可点的卡片"
            desc="onClick 跳转类"
            onClick={() => message.info("点了卡片")}
          />
        </TileGrid>
      </div>
    </div>
  );
}
