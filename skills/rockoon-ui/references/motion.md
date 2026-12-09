# 动效

目标：**有感知但不抢戏**。所有动画都应该让界面显得更快，而不是让人等。

## 现成的类（`styles/rockoon-ui.css`）

| 类 | 效果 | 用在 |
|---|---|---|
| `.route-enter` | 整页从 99.2% 淡入放大，0.28s | 路由容器（`AnimatedRoutes` 已带，按 pathname 重挂载触发） |
| `.stagger` | 直接子元素依次从 97% 缩放淡入，间隔 45ms | 卡片网格、表单分区容器 |
| `.stagger-rows` | 直接子元素依次从左 10px 滑入，间隔 22ms | 列表（`ListPage` 已带） |
| `.bg-drift-a/b/c` | 30~46 秒一个来回的漂移 | 背景光晕 |
| `animate-in fade-in-0 duration-1000` | tw-animate-css 的进场 | 背景层切换、懒加载内容 |

前 12（卡片）/ 15（行）个子元素逐个错开，之后的一起出现——长列表不会越等越久。
缓动统一 `cubic-bezier(0.22, 1, 0.36, 1)`（快出慢停）。

## 规则

1. **只动 opacity 和 transform。** 不动 width / height / top / margin（侧栏宽度是例外，它是用户主动的布局切换）。
2. **transform 只能缩小、向左、向上。** main 是 `overflow-auto`：往下 / 往右 / 放大的 transform 会暂时撑大滚动区域，滚动条闪一下。
3. **fill-mode 用 `backwards`，不用 `both`。** `both` 在动画结束后继续占着 transform，子元素自己的 hover transform（比如卡片上浮）会失效。
4. 尊重 `prefers-reduced-motion: reduce`：所有类都已在媒体查询里关掉；主题切换也会跳过 View Transition。
5. **窗口不在前台就停。** `watchWindowActivity()` 给 `<html>` 加 `data-idle`，CSS 里所有 animation `paused`。JS 驱动的（canvas、setInterval、rAF）CSS 停不了，必须读 `useWindowActive()`，不在前台就卸掉组件，回来再淡入。
6. 背景动效：极慢（几十秒）、极淡（opacity ≤ 0.2，描边 ≤ 0.15）、带 mask 四周渐隐；动整层用 CSS transform，**不要用 SMIL 或每帧改 SVG 属性**（重绘成本高）。
7. 选中态滑动（侧栏 `ActiveIndicator`）：首次定位不要动画（`transition: none`），之后才滑。

## 主题切换

`useThemeEffect` → `runInTransition` → `document.startViewTransition`，整页 0.4s 交叉淡化。
同一帧的多个改动会合并进一个过渡；不要自己再开一个。

## 悬停与按压

- 行：`transition-colors` + `hover:bg-accent/60`。
- 行尾操作：`opacity-60` → `group-hover/row:opacity-100`（键盘聚焦时也显出：`focus-visible:opacity-100`）。
- 可点卡片：`hover:-translate-y-0.5`（向上，符合规则 2）。
- 色块：`hover:scale-110`（小元素且不在滚动边缘，可以放大）。
