---
name: rockoon-ui
description: React + shadcn/ui + Tailwind v4 + zustand 应用界面的设计规范与预制组件（提炼自 Rockoon 启动器）。用于：搭建或改造「应用型」前端（桌面应用 / 管理后台 / 工具类 Web App）的整体骨架、主题色系统、页面布局（列表页 / 表单页 / 概览页）、工具栏、弹窗与提示、动效与 WebView 性能；新增页面或组件时保持统一风格；也适用于 Wails（及 Electron / Tauri）无边框窗口的标题栏与窗口细节。Triggers: "shadcn 应用骨架", "侧栏 + 页面头", "主题色 / 暗色切换", "列表页 / 设置页怎么写", "toast 还是 dialog", "界面动效", "rockoon 风格", "React admin/desktop UI kit".
---

# rockoon-ui

一套「应用型」前端的样式规范 + 可直接拷贝的组件模板。技术栈：
React 18+ · TypeScript strict · shadcn/ui（new-york，`radix-ui` 单包）· Tailwind v4 · zustand · react-router · lucide-react · sonner。
桌面壳是可选层（无边框标题栏 + 窗口适配器，默认对接 Wails v2），其余都与平台无关。

## 先做什么

1. **新项目 / 首次接入**：跑安装脚本把模板拷进项目（不会覆盖已有文件）：
   ```bash
   node <skill>/scripts/install.mjs <项目根> [--desktop]   # --desktop：加上无边框标题栏（Wails）
   ```
   它会列出缺的依赖和 shadcn 组件（`pnpm dlx shadcn@latest add ...`），按提示装好。
   然后按下面「应用骨架」接线。
2. **已接入的项目**：先看项目里已有的 `components/app/*`、`lib/rockoon-ui/*`，**扩展它们，不要另起一套**。
3. 写代码前按任务读对应参考（都很短）：

| 任务 | 读 |
|---|---|
| 配色、主题色、暗色、状态色、canvas 取色 | [references/tokens-and-theme.md](references/tokens-and-theme.md) |
| 应用骨架、新页面、列表页 / 表单页 / 概览页、工具栏顺序 | [references/layout-and-pages.md](references/layout-and-pages.md) |
| 组件 API 速查 | [references/components.md](references/components.md) |
| toast / 弹窗 / 确认 / 进度 | [references/feedback.md](references/feedback.md) |
| 动效（切页、依次浮现、背景、暂停）、WebView 滚动性能 | [references/motion.md](references/motion.md) |
| 状态、偏好持久化、按需加载、i18n、图标 | [references/state-and-data.md](references/state-and-data.md) |
| 桌面壳（Wails 无边框标题栏、拖拽区、平台层、和 Go 后端交互） | [references/desktop-shell.md](references/desktop-shell.md) |
| 改完怎么验证（类型检查、无头截图、常见坑） | [references/verification.md](references/verification.md) |

## 应用骨架

```tsx
// 根组件：主题 + 全局宿主
const theme = usePref(s => s.theme);
useDarkMode(theme);                         // <html class="dark">，切换时整页交叉淡化
useAccent(usePref(s => s.accent));          // <html data-accent="...">
useEffect(() => watchWindowActivity(), []); // 失焦时暂停所有动效

<AppToaster theme={theme === "auto" ? "system" : theme} />
<GlobalDialogHost />
<TooltipProvider>
  <div className="flex h-screen flex-col bg-background text-foreground">
    <TitleBar brand={<AppBrand .../>} />          {/* 可选：无边框桌面窗口 */}
    <div className="relative flex flex-1 overflow-hidden">
      <AppBackground type={bg} />                 {/* 背景层：main 外面 */}
      <AppSidebar entries={...} collapsed={...} onCollapsedChange={...} />
      <main className="relative flex-1 overflow-auto">
        <AnimatedRoutes preload={preloadPages}><Routes>...</Routes></AnimatedRoutes>
      </main>
    </div>
  </div>
</TooltipProvider>
```

完整可运行示例：仓库里的 `playground/`。

## 硬规则（违反任何一条都算 bug）

**组件与样式**
- 只用 shadcn 组件 + Tailwind + lucide。**不引入第二个 UI 库**；缺什么用 `shadcn add` 加，或在 `components/app/` 里组合。
- 颜色只用语义 token（`bg-primary/10`、`text-muted-foreground`、`text-success`、`border`），**不写死 `blue-500` / 十六进制**。唯一例外：窗口关闭按钮悬停红。
- 每个页面用 `ListPage`（列表）或 `ScrollPage`（表单 / 概览）做骨架：页头固定在滚动区外，只滚内容。不手写 header，不做 sticky 页头。
- 列表行一律 `ListRow` + `RowAction`；空列表一律 `EmptyState`，并尽量给出路（导入 / 去下载 / 清空搜索）。
- 工具栏顺序固定：`[搜索] [页面特有…] │ [次要图标按钮…] [主操作实心按钮]`。次要操作是 `IconAction`（图标 + tooltip），主操作永远在最右，`size="sm"`。
- 图标块统一：主色 10% 淡底 + 主色图标，`rounded-lg`，页头 `size-9`、行 `size-9`、卡片 `size-10`、分区标题 `size-7`。
- 数字用 `tabular-nums`；文件名、版本号、后缀用 `font-mono` / `Tag`。

**交互与反馈**
- 能用 toast 就别用弹窗；需要用户做决定才弹窗。确认用 `await dialog.confirm(...)`，不可逆操作 `destructive: true`。
- 不要在组件里直接调后端（`window.go.*`、`fetch()`）或壳的 API：业务走 `backend` / services，窗口 / 事件 / 对话框走平台层（`src/platform/*`）。
- 长任务不阻塞界面：异步 + 进度事件 + 可取消；进度更新用 rAF 节流。

**动效**
- 只用 opacity 和「缩小 / 向左 / 向上」的 transform；fill-mode 用 `backwards`。
- 容器加 `.stagger`（卡片）或 `.stagger-rows`（列表行）；切页动画由 `AnimatedRoutes` 负责。
- JS 驱动的动效必须接 `useWindowActive()`，不在前台就卸掉；尊重 `prefers-reduced-motion`。
- **不用 `backdrop-blur`**（半透明层用 /92~/95 不透明度代替），不用大半径 `filter: blur`（用 radial-gradient），选中态不改字重。

**状态**
- 组件里从 zustand 取值用 selector（`usePref(s => s.theme)`），不要整份取。
- `SchemaForm` 不订阅 store：调用方要先 selector 订阅值，再 `field(value, setter)`。
- 同一份持久化数据只有一个写入方（一个 store 的订阅 / 一个 service），不要多处各写各的。

## 新增一个页面（清单）

1. `views/XxxPage.tsx`：列表型 → `ListPage`；表单型 → `ScrollPage` + `FormSection` + `SchemaForm`（分区多加 `nav`）；概览型 → `ScrollPage` + `TileGrid` / `StatTile`。
2. 在页面注册处用 `page(() => import(...))` 懒加载，加路由和侧栏条目（`SidebarEntry`，图标从 lucide 显式 import）。
3. 文案进 i18n（如果项目有），组件里用订阅式的 `useT()`。
4. 类型检查 + 跑起来看一眼（亮 / 暗、一个非默认主题色、侧栏收起）。

## 组件清单

`components/app/`：`AppSidebar`（+ `SidebarTip`、`sidebarItemClass`）· `PageHeader` · `ScrollPage` · `ListPage` · `ListRow` / `RowAction` / `Tag` / `EmptyState` · `IconAction` / `ToolbarSearch` / `ToolbarDivider` · `FormSection` · `SchemaForm`（+ `field`、`fieldOf`）· `SectionNav` · `Tile` / `TileGrid` / `StatTile` · `AccentPicker` · `StatusDot` · `GlobalDialogHost` · `AppToaster` · `TitleBar` / `AppBrand` / `WindowControls` + `lib/rockoon-ui/window-host`（--desktop）

`components/backgrounds/`：`AppBackground`（登记表 + 懒加载 + 失焦卸载）· `AuroraBackground` / `IsometricBackground` / `DotsBackground`

`lib/rockoon-ui/`：`theme`（useDarkMode / useAccent / useThemeEffect / runInTransition / usePrimaryColor / ACCENTS）· `feedback`（message / dialog）· `dialog-store` · `activity` · `pages`（createPageRegistry / AnimatedRoutes）· `scroll-spy` · `platform`

`styles/rockoon-ui.css`：token、主题色预设、动效类、基础层。
