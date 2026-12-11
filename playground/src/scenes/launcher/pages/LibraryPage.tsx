import { useEffect, useMemo, useState } from "react";
import { FileArchive, FolderOpen, FolderPlus, Import, Library, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import ListPage from "@/scenes/launcher/components/ListPage";
import { EmptyState, ListRow, RowAction, Tag } from "@/scenes/launcher/components/ListRow";
import { IconAction, ToolbarDivider, ToolbarSearch } from "@/scenes/launcher/components/Toolbar";
import { dialog, message } from "@/scenes/launcher/lib/feedback";

interface Item {
  name: string;
  ext: string;
  size: string;
  enabled: boolean;
}

const SAMPLE: Item[] = Array.from({ length: 14 }, (_, i) => ({
  name: `Resource ${String(i + 1).padStart(2, "0")}`,
  ext: i % 3 === 0 ? "zip" : "nmo",
  size: `${(i * 37) % 900 + 12} KB`,
  enabled: i % 4 !== 1
}));

export default function LibraryPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const load = () => {
    setLoading(true);
    setTimeout(() => {
      setItems(SAMPLE);
      setLoading(false);
    }, 400);
  };
  useEffect(load, []);

  const shown = useMemo(
    () => items.filter(i => i.name.toLowerCase().includes(query.toLowerCase())),
    [items, query]
  );

  const remove = async (item: Item) => {
    const ok = await dialog.confirm({
      title: `删除 ${item.name}？`,
      content: "文件会被移到回收站。",
      confirmText: "删除",
      cancelText: "取消",
      destructive: true
    });
    if (!ok) return;
    setItems(list => list.filter(x => x !== item));
    message.success(`已删除 ${item.name}`);
  };

  return (
    <ListPage
      icon={Library}
      title="资源库"
      subtitle={`${shown.length} / ${items.length} 项`}
      loading={loading}
      empty={
        shown.length === 0 &&
        (query ? (
          <EmptyState
            title="没有匹配的结果"
            action={
              <Button size="sm" variant="outline" onClick={() => setQuery("")}>
                清空搜索
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={<Library />}
            title="还没有资源"
            hint="导入本地文件，或者从下载站获取。"
            action={
              <Button size="sm" onClick={load}>
                <Import />
                导入
              </Button>
            }
          />
        ))
      }
      actions={
        <>
          <ToolbarSearch value={query} onChange={setQuery} placeholder="搜索资源" />
          <IconAction label="新建文件夹" onClick={() => message.info("新建文件夹")}>
            <FolderPlus />
          </IconAction>
          <ToolbarDivider />
          <IconAction label="刷新" onClick={load}>
            <RefreshCw />
          </IconAction>
          <IconAction label="打开目录" onClick={() => message.info("打开目录")}>
            <FolderOpen />
          </IconAction>
          <Button size="sm" className="ml-1" onClick={() => setItems([])}>
            <Import />
            导入
          </Button>
        </>
      }
    >
      {shown.map(item => (
        <ListRow
          key={item.name}
          leading={
            <Switch
              checked={item.enabled}
              onCheckedChange={v =>
                setItems(list => list.map(x => (x === item ? { ...x, enabled: v } : x)))
              }
            />
          }
          icon={<FileArchive />}
          title={item.name}
          dimmed={!item.enabled}
          meta={
            <>
              <Tag>{item.ext}</Tag>
              <span className="tabular-nums">{item.size}</span>
            </>
          }
          onClick={() => message.info(`打开 ${item.name}`)}
          actions={
            <RowAction label="删除" destructive onClick={() => void remove(item)}>
              <Trash2 />
            </RowAction>
          }
        />
      ))}
    </ListPage>
  );
}
