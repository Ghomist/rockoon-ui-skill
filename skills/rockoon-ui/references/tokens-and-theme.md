# 颜色 token 与主题

## 三个变量推出全部颜色

`styles/rockoon-ui.css` 里所有颜色都是 `oklch(L C H)`，并且只由三个变量决定：

| 变量 | 含义 | 默认 |
|---|---|---|
| `--h` | 主色色相 | 262（蓝） |
| `--c` | 主色彩度 | 0.19 |
| `--nc` | 中性色带主色倾向的强度（0 = 纯灰） | 1 |

中性色（背景、边框、muted、侧栏）也带一点同色相的彩度（`calc(0.008 * var(--nc))`），
所以换主题色时整个界面的冷暖一起变，而不只是按钮变色。低彩度主题（`slate`）把 `--nc` 调小，避免发脏。

暗色在 `.dark` 里重新给 L 值；主色在暗色下提亮（L 0.53 → 0.7）并降彩度（`--c * 0.8`），否则刺眼。

## 主题色预设

```css
:root[data-accent="rose"] { --h: 8; --c: 0.19; }
```

- `useAccent(accent)` 把偏好写到 `<html data-accent>`。
- **新增预设要改两处**：CSS 的 `[data-accent=x]` 和 `theme.ts` 的 `ACCENTS`（色板展示用的副本）。两边不一致时色板和实际颜色对不上。
- 预设名可以贴合产品语义（Rockoon 里是「天空 / 深海 / 暮光 / 樱花…」），显示名走 i18n，传给 `AccentPicker` 的 `labels`。

## 明暗

- `useDarkMode(mode)`：`auto | light | dark` + 系统设置 → `<html class="dark">`。Tailwind 的 `dark:` 变体由 `@custom-variant dark (&:is(.dark *))` 定义。
- 首次在 layout effect 里同步设置（第一帧前，不闪）；之后通过 View Transition 整页交叉淡化（0.4s）。
- **同一帧里明暗和主题色一起变**（比如导入设置）时，`runInTransition` 会合并成一次过渡。不要自己连续调两次 `document.startViewTransition`：后一个会打断前一个，中间帧新旧颜色混在一起。
- 多窗口应用：**每个窗口的根组件**都要调 `useDarkMode` / `useAccent`。
- sonner：给 `AppToaster` 传应用自己的明暗（auto → `"system"`）。别依赖 next-themes，没挂 Provider 时它永远跟随系统。

## 语义 token 速查

| 用途 | 类 |
|---|---|
| 页面底 | `bg-background`；有背景动效时列表区 `bg-background/70`、页头 `bg-background/95` |
| 卡片 | `bg-card`；表单分区 `bg-card/92` |
| 侧栏 / 标题栏 | `bg-sidebar/95` |
| 图标块 | `bg-primary/10 text-primary`（页头再加 `ring-1 ring-primary/15 ring-inset`） |
| 悬停行 | `hover:bg-accent/60`；选中 `bg-accent/70` |
| 次要文字 | `text-muted-foreground`；更淡 `text-muted-foreground/70` |
| 成功 / 运行中 | `text-success` / `bg-success` |
| 警告 | `text-warning` / `bg-warning` |
| 危险 | `text-destructive`；危险图标按钮悬停 `hover:bg-destructive/10 hover:text-destructive` |
| 分隔线 | `border` / `divide-border/70` |

半透明层**不加 `backdrop-blur`**（WebView 里滚动 / 背景动画时每帧重算，见 motion.md「WebView 性能」）。
背景透出来靠低不透明度，不靠模糊。

状态色（success / warning / destructive）**固定色相**，不随主题色变——绿色永远表示成功。

## 取色给 canvas / WebGL

canvas 的 `fillStyle` 在部分环境不认 `oklch()`。用 `usePrimaryColor()` 拿 hex：
它把变量画到 1×1 canvas 上读回像素，并用 MutationObserver 盯 `<html>` 的 `class` / `data-accent`。
**别在 effect 里直接 `getComputedStyle` 读一次就完事**：View Transition 的回调是异步的，effect 执行时新颜色可能还没生效。

## CSS 里做派生色

相对颜色语法可以从主色派生：

```tsx
style={{ background: "oklch(from var(--primary) l c calc(h + 55))" }}  // 偏开 55° 色相
```

背景光晕就是这样做出不单调的多色渐变的。

## 字体

Tailwind 默认的 mono 栈不含 CJK 字体，中文会回退到宋体（小字号下点阵锯齿）。
`--font-mono` 已补上 `Microsoft YaHei UI` / `PingFang SC`。正文字体用系统默认即可。
