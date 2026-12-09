# 状态、数据流与加载

## 分层

```
组件 ──► store（zustand） / service（普通函数） ──► backend 封装（Go 绑定 / fetch） ──► 后端
```

- **组件里不直接调后端**（`window.go.*` / `fetch()`）。所有 IPC / HTTP 集中在一个 `backend` 模块（一个对象导出各个方法），类型在那里定义一次。
- service 是普通导出函数（不是 hook）：`launchGame()`、`importPackage()`。可以在组件外调用（深链、快捷键、定时器）。
- store 用 zustand `create()`；需要按字段订阅副作用时加 `subscribeWithSelector`。

## zustand 用法

```ts
const theme = usePref(s => s.theme);                 // ✓ selector，只在 theme 变时重渲染
const pref = usePref();                              // ✗ 任意字段变都重渲染
const running = useDownloads(s => s.tasks.filter(t => t.running).length);  // ✓ 派生成原始值
usePref.setState({ theme: "dark" });                 // 组件外也能写
usePref.getState().route;                            // 事件处理里读最新值，不订阅
```

- selector 返回新数组 / 对象会导致每次都重渲染（zustand v4 默认 `Object.is` 比较）：派生成数字 / 字符串，或用 `useShallow`。
- 直接改 state 对象（`getState().x = 1`）订阅者收不到，一律 `setState`。

## 偏好持久化

推荐 zustand 自带的 `persist`：

```ts
export const usePref = create<Pref>()(persist(() => defaults, {
  name: "app-pref",
  merge: (persisted, current) => {
    const p = { ...current, ...(persisted as Partial<Pref>) };
    if (!VALID_THEMES.includes(p.theme)) p.theme = defaults.theme;   // 兜底：老版本 / 手改的值
    return p;
  }
}));
```

- 每个枚举型字段都在 merge 里兜底。删掉某个选项（比如一种背景）后，老用户 localStorage 里的旧值要换回默认。
- 高频变化的值（计时、进度）不要每秒写一次 storage：攒够阈值或防抖再写。
- **一份数据只有一个写入方。** 比如「配置对象改了就写回文件」只在一个 store 订阅里做（防抖 + 串行队列），不要在各个页面各写一次；需要立刻落盘时（启动外部程序前）提供 `flushXxx()`。
- 多窗口共用 localStorage 时，从属窗口只读（监听 `storage` 事件同步），不要整份写回——会用启动时的旧快照盖掉主窗口的新值。

## 页面按需加载

```ts
const { page, preloadPages } = createPageRegistry();
const Settings = page(() => import("@/views/Settings"));
// ...
<AnimatedRoutes preload={preloadPages}><Routes>...</Routes></AnimatedRoutes>
```

每页一个 chunk，首屏只加载当前页，空闲时预取其余页面。重的可选模块（某种背景依赖 motion / canvas 库）也 lazy，只有选中时才下载。

## 路由

- 应用型（尤其桌面）用 `MemoryRouter`：没有地址栏，当前路由存进偏好、启动时恢复。网页应用用 `BrowserRouter` 即可，其余不变。
- 未知路径 `<Navigate to="/home" replace />`。
- 菜单 = 路由的单一来源：侧栏条目和 `<Route>` 从同一份配置生成，加页面只改一处。页头标题 / 图标也可以从这份配置按 pathname 查（`findRouteItem`）。

## 图标

- 直接 `import { Music } from "lucide-react"`，传组件。
- 如果菜单配置必须是可序列化数据（字符串图标名），写一个**显式列出**的映射表：
  ```ts
  const ICONS: Record<string, LucideIcon> = { music: Music, settings: Settings };
  export const resolveIcon = (n: string) => ICONS[n] ?? Circle;
  ```
  **不要** `import * as Icons from "lucide-react"`：rollup 无法 tree-shake，整套图标进 bundle（实测 +600KB）。

## i18n（如果需要）

最小实现：zustand 存当前语言 + `import.meta.glob("./languages/*.json", { eager: true })`。

- `t(key, params?, count?)`：点分 key、`{param}` 插值、`"零 | 一 | {n} 个"` 复数，缺失回退英文再回退 key。
- 组件里用 `const t = useT()`（订阅语言，切换时重渲染）；组件外直接 `t()`。
- 组件模板本身不依赖 i18n：文案都通过 props 传入（`labels`、`placeholder`）。

## 加载与空状态

- 首次加载：`ListPage loading`（居中转圈）；刷新时保持旧列表、按钮转圈或 toast，不要整页闪成转圈。
- 骨架屏只用于布局固定、加载 > 300ms 的区域；多数本地数据直接转圈即可。
- 启动时不确定状态（还在读配置）就显示一个只有 logo 的开屏，**不要先渲染「未配置」页再跳走**（慢盘上会闪几百毫秒）。
