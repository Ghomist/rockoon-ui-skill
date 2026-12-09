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
6. 背景动效：极慢（几十秒）、极淡（具体上限见下面「WebView 性能」第 7 条）、带 mask 四周渐隐；动整层用 CSS transform，**不要用 SMIL 或每帧改 SVG 属性**（重绘成本高）。
7. 选中态滑动（侧栏 `ActiveIndicator`）：首次定位不要动画（`transition: none`），之后才滑。

## WebView 性能

桌面 WebView（WebView2 / WKWebView）和低配机器上，下面几条会直接决定滚动是否卡顿（Rockoon 逐条实测过）：

1. **会动的内容上方不要 `backdrop-blur`。** 侧栏、标题栏、页头、表单卡片都在动态背景和滚动内容之上，
   模糊每帧都要重算。用高不透明度代替：标题栏 / 侧栏 `/95`、页头 `/95`、卡片 `/92`、列表区 `/70`（列表区下面没有别的层）。
2. **不要 sticky + 半透明的页头。** 页头放在滚动容器外面（`ScrollPage` / `ListPage` 的结构），只让内容区滚。
3. **大面积柔光用 `radial-gradient`，不用 `filter: blur(100px+)`。** 视觉几乎一样，成本差几个数量级。
4. **背景层隔离**：容器 `contain-strict` + `[transform:translateZ(0)]`（独立合成层），会动的块 `will-change-transform`。
   侧边目录这类静态侧栏也加 `contain-strict`。
5. **选中态不要改字重。** `font-normal ↔ font-medium` 会让文字重排；滚动联动高亮（scroll spy）时每次切换都触发布局（实测一次 ~70ms）。
   字重固定，选中只改颜色 / 背景 / 一个 opacity 过渡的指示条。
6. 滚动容器加 `overscroll-contain`，避免滚到头时带动外层。
7. 背景透明度要低：描边 ≤ 0.06、填充 ≤ 0.03、光晕 ≤ 0.16。太显眼的背景本身就是噪音。

## 主题切换

`useThemeEffect` → `runInTransition` → `document.startViewTransition`，整页 0.4s 交叉淡化。
同一帧的多个改动会合并进一个过渡；不要自己再开一个。

## 悬停与按压

- 行：`transition-colors` + `hover:bg-accent/60`。
- 行尾操作：`opacity-60` → `group-hover/row:opacity-100`（键盘聚焦时也显出：`focus-visible:opacity-100`）。
- 可点卡片：`hover:-translate-y-0.5`（向上，符合规则 2）。
- 色块：`hover:scale-110`（小元素且不在滚动边缘，可以放大）。
