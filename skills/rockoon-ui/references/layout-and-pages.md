# 应用骨架与页面布局

## 骨架

```
┌───────────────────────── TitleBar（可选，h-12，bg-sidebar/85）────────────────────────┐
├── AppSidebar（w-52 ↔ w-14）──┬── main（flex-1 overflow-auto）──────────────────────────┤
│ 首页                          │ PageHeader（图标块 · 标题 · 副标题 ········ 操作）       │
│ ─ 分组标题 ─                  ├──────────────────────────────────────────────────────────┤
│ 页面…                         │ 页面内容                                                 │
│ ───────────                   │                                                          │
│ 底部：状态 / 菜单 / 收起按钮  │            （AppBackground 在 main 后面，隐约透出）      │
└───────────────────────────────┴──────────────────────────────────────────────────────────┘
```

- 根容器 `flex h-screen flex-col`，中间 `relative flex flex-1 overflow-hidden`，只有 `main` 滚动。
- 背景层放在 main **外面**、路由外面：切页不重挂载，内容高度也撑不动它。
- 半透明层级：标题栏 / 侧栏 `/85`，页头 `/85`，列表区 `/70`，卡片 `/80`。背景是氛围，不能影响可读性。

## 侧栏

- 条目用数据描述（`SidebarEntry[]`）：`link`、`section`（分组小标题）、`action`（开新窗口、外链）。
- **分组用 section 小标题，不用可折叠分组**：可折叠的选中态、收起态都更复杂，用户也要多点一下。
- 选中态不是每项自己画，而是 `ActiveIndicator` 量出 `[data-active="true"]` 的位置画一块、切页时滑过去。自己加可选中条目时要带 `data-active`。
- 收起时：名字淡出（不卸载，否则宽度动画一开始字就没了），名字进 tooltip；section 文字淡出换成一条线，高度不变（下面的项不跳）；徽标缩成右上角小圆点。
- 外链多的话收进底部一个下拉菜单，别常驻占位（窗口一矮就出滚动条）。
- 运行状态（「游戏运行中 + 时长」之类）放侧栏底部，用 `StatusDot`。

## 页面的三种形态

### 列表页（资源、文件、记录）

```tsx
<ListPage icon={Music} title="音乐" subtitle={`${n} 首`} loading={loading}
  empty={files.length === 0 && <EmptyState icon={<Music />} title="还没有音乐" action={...} />}
  actions={<>
    <ToolbarSearch value={q} onChange={setQ} placeholder="搜索" />
    <IconAction label="新建文件夹" onClick={...}><FolderPlus /></IconAction>
    <ToolbarDivider />
    <IconAction label="刷新" onClick={refresh}><RefreshCw /></IconAction>
    <IconAction label="打开目录" onClick={open}><FolderOpen /></IconAction>
    <Button size="sm" className="ml-1" onClick={importFiles}><Import />导入</Button>
  </>}>
  {files.map(f => <ListRow key={f.id} icon={<Music />} title={f.name}
     meta={<><Tag>WAV</Tag><span className="tabular-nums">{size}</span></>}
     actions={<RowAction label="删除" destructive onClick={...}><Trash2 /></RowAction>} />)}
</ListPage>
```

- 行高紧凑（`py-2`），行之间分隔线，不用卡片。整行可点时 `onClick`，开关放 `leading`，操作放 `actions`（两者的点击不会冒泡到整行）。
- 禁用项 `dimmed`（图标变淡 + 名字划线），不要藏起来。
- 播放 / 进行中的行：改 `iconClassName`（如 `rounded-full bg-primary text-primary-foreground`）+ 标题 `text-primary` + meta 里加一个状态。
- 搜索：前端模糊过滤即可；无结果的 EmptyState 给「清空搜索」。

### 表单 / 设置页

```tsx
<div className="flex min-h-full flex-col">
  <PageHeader icon={Settings2} title="设置" subtitle={`v${version}`} sticky />
  <div className="stagger mx-auto flex w-full max-w-3xl flex-col gap-4 p-5 lg:p-6">
    <FormSection icon={Palette} title="外观"><SchemaForm items={appearance} /></FormSection>
    <FormSection icon={Wifi} title="网络" description="..."><SchemaForm items={network} /></FormSection>
  </div>
</div>
```

- 内容限宽 `max-w-3xl`（有左侧目录时 `max-w-4xl`），居中。
- 分区多（≥5）时加左侧 `SectionNav` + `useScrollSpy`，aside `sticky top-20 hidden md:block`。
- 一行一项：左标签（`?` 悬停说明放细节，不要把说明塞进标签），右控件。下拉 `w-60`，数字框 `w-28/32`。
- 复杂设置（代理、账号）别全摊在表单里：一行一个按钮，按钮文字写当前状态（「系统代理」），点开 Dialog 改。
- 平台 / 能力不支持的项用 `hidden: true` 隐藏，整个分区不支持就不渲染分区。
- 危险操作（清空数据）放最后一个「调试」分区，二次确认 `destructive`。

### 概览 / 首页

- `PageHeader` 右侧放全局主操作（「启动」）。
- 上面一排 `StatTile`（3 列），下面 `TileGrid` 放快捷设置：每个 `Tile` 右侧一个控件（开关 / 按钮 / 下拉），说明一行、截断。
- 整块可点的 Tile（跳转）不要再放控件。

## 工具栏规则

顺序：`[搜索] [页面特有…] │ [刷新] [打开目录] … [主操作]`

- 次要操作只有图标，名字在 tooltip（同时是 `aria-label`）。
- 主操作只有一个，实心、带图标 + 文字，最右。
- 所有同类页面顺序、图标保持一致（用户靠位置记忆）。可以为一类页面封一个 `XxxToolbar` 组件锁住顺序。

## 尺寸节奏

| 元素 | 尺寸 |
|---|---|
| 标题栏 | `h-12` |
| 页头 | `px-5 py-3`，标题 `text-[15px] font-semibold`，副标题 `text-xs` |
| 侧栏项 / 小按钮 | `h-8`（`size="sm"` / `icon-sm`） |
| 列表行 | `px-5 py-2`，标题 `text-sm font-medium`，meta `text-xs` |
| 卡片内边距 | `p-4`（Tile）/ `py-5 px-5`（FormSection） |
| 页面内容 | `p-5 lg:p-6`，块间 `gap-4`，大块间 `gap-6` |
| 圆角 | 卡片 `rounded-xl`，图标块 `rounded-lg`，按钮 `rounded-md` |
