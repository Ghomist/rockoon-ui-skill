# 组件 API 速查

所有组件都在模板里有 JSDoc，这里只列要点。导入路径按安装脚本的默认位置。

## 布局

### `AppSidebar` — `@/components/app/AppSidebar`
```ts
entries: SidebarEntry[]          // {kind:"link",label,to,icon,badge?} | {kind:"section",label} | {kind:"action",label,icon,onClick,external?}
collapsed: boolean; onCollapsedChange(next)
footer?: (collapsed) => ReactNode   // 底部状态 / 菜单
labels?: { expand; collapse }
```
导出 `SidebarTip`（收起时给自定义底部项加 tooltip）、`sidebarItemClass(active)`（自定义条目复用同一样式）。依赖 react-router 的 `Link` / `useLocation`。

### `PageHeader`
`icon? title subtitle? actions? className?` —— 不做 sticky，放在滚动容器外面。

### `ScrollPage`
`icon? title subtitle? actions? nav? scrollRef? width? children` —— 表单页 / 概览页骨架：固定页头 + 只滚内容区 + 可选左侧目录。

### `ListPage`（同样是固定页头 + 只滚列表区）
`icon? title subtitle? actions? loading? empty? onScroll? children` —— `loading` 显示转圈；`empty` 非 false 时替代列表。子元素自动 `.stagger-rows` + 分隔线。

### `FormSection`
`id? title icon? description? badge? actions? children` —— `id` 给 `SectionNav` 跳转。

### `SectionNav` + `useScrollSpy` / `scrollToSection`（`@/lib/rockoon-ui/scroll-spy`）
```tsx
const active = useScrollSpy(ids, scrollContainerRef);
<SectionNav items={[{id,label,icon,badge}]} activeId={active} onSelect={scrollToSection} />
```

## 列表

### `ListRow`
`leading? icon iconClassName? title meta? dimmed? selected? onClick? actions?` —— 可点时支持键盘 Enter / Space。

### `RowAction`
`label onClick destructive? disabled? children(icon)` —— 平时 60% 透明，悬停行时显出。

### `Tag` · `EmptyState{icon? title hint? action?}`

## 工具栏（`@/components/app/Toolbar`）

`IconAction{label onClick disabled? active?}` · `ToolbarSearch{value onChange placeholder}`（Esc 清空、带清除按钮）· `ToolbarDivider`

## 表单（`@/components/app/SchemaForm`）

```ts
type SchemaItem =
  | { type: "select"; field; options: {value,label}[] }      // 数字值会按数字写回
  | { type: "input"; field: Field<string>; placeholder? }
  | { type: "switch"; field: Field<boolean> }
  | { type: "slider"; field: Field<number>; min? max? step? format? }
  | { type: "number"; field: Field<number>; min? max? }      // 空 / NaN 不写回
  | { type: "number-pair"; field; field2; separator?; unset?: {value, placeholder} }
  | { type: "button"; onClick; text? }
  | { type: "custom"; render }
// 公共：label, tip?, hidden?
field(value, setter)            // 最常用
fieldOf(obj, key, replace)      // 绑对象的某个键（不可变替换）
```
标签列宽 `clamp(140px, 35%, 360px)`，窄容器（< 28rem，容器查询）自动上下排。

**`SchemaForm` 不订阅任何 store**，调用方必须先 `const v = useStore(s => s.v)` 再 `field(v, ...)`，否则改了界面不动。

## 卡片（`@/components/app/Tile`）

`Tile{icon label desc? children? onClick?}` · `TileGrid{title? children}`（1/2/3 列，`.stagger`）· `StatTile{label value hint? icon?}`

## 小件

- `AccentPicker{value onChange labels?}` —— 色块直接用预设的 h/c 画渐变，role=radiogroup。
- `StatusDot{active tone?}` —— 运行中脉冲；tone: success / warning / destructive / primary。

## 全局宿主（每个窗口根部挂一次）

- `GlobalDialogHost` —— 渲染 `dialog.*` 打开的弹窗。
- `AppToaster{theme}` —— sonner，点任意位置关闭、richColors、右上角。

## 背景（`@/components/backgrounds`）

`AppBackground{type}`，`BACKGROUNDS` 登记表（`none | aurora | isometric | dots`），`BackgroundId` 类型可直接用在偏好里。
新增：在 `patterns.tsx` 写组件 → 在 `BACKGROUNDS` 加一行；JS 驱动的再加进 `SCRIPTED`。

## 桌面（`--desktop`）

`TitleBar{brand? center? actions?}` · `AppBrand{logo name version?}` · `WindowControls`（没有窗口宿主时不渲染）。
`window-host`：`WindowHost` 接口、`wailsWindowHost(overrides?)`、`setWindowHost()`、`getWindowHost()`。

## lib

- `theme`：`useDarkMode(mode)` `useAccent(id)` `useSystemDark()` `useThemeEffect(apply, value)` `runInTransition(fn)` `usePrimaryColor(var?)` `ACCENTS` `AccentId` `ThemeMode`
- `feedback`：`message.{success,error,info,warning,loading,promise}` `dialog.{create,info,success,warning,error,confirm,close,closeAll}`
- `activity`：`watchWindowActivity()` `useWindowActive()`
- `pages`：`createPageRegistry()` → `{ page, preloadPages }`，`AnimatedRoutes{preload?}`，`whenIdle(cb)`
- `platform`：`inWails` `isMac` `isWindows` `isLinux`
