# 色彩

## 三个变量推出整套颜色

`rockoon-ui.css` 里的颜色都是 `oklch(明度 彩度 色相)`，由三个变量算出来：

| 变量 | 含义 | 默认 |
|---|---|---|
| `--h` | 主色色相 | 262（天空蓝） |
| `--c` | 主色彩度 | 0.19 |
| `--nc` | 中性色染上主色的程度，0 为纯灰 | 1 |

背景、边框、灰字也带一点同色相的彩度，所以换色时变的是整体氛围，而不只是按钮。

## 选一个适合业务的主色

自带 8 个：`blue`（默认）`indigo` `violet` `rose` `amber` `emerald` `teal` `slate`。用 `<html data-accent="rose">` 或 `useAccent("rose")` 切换。

品牌有自己的颜色就直接写，不必从预设里挑：

```css
:root { --h: 35; --c: 0.16; }
:root[data-accent="forest"] { --h: 145; --c: 0.12; }   /* 或者加一个预设 */
```

- 不同色相能承受的彩度不同：蓝紫可以到 0.2，青绿在 0.12 ~ 0.15 更自然。
- 想要近乎黑白的冷静感：`--c` 降到 0.03 左右，`--nc` 降到 0.6。
- 黄、浅绿这类明亮色相，留意实心主色上的文字对比度，必要时调 `--primary` 的明度或换 `--primary-foreground`。
- 用 `AccentPicker` 让用户选色时，新预设也要加进 `theme.ts` 的 `ACCENTS`，色板才会显示。

## 明暗

暗色是重新定的明度，不是反相：底色接近黑但带着色相，卡片比底色略亮，边框用半透明白，主色提亮并略降彩度。

`useDarkMode("auto" | "light" | "dark")` 负责挂 `<html class="dark">`。

## 语义色

`success`（绿）、`warning`（橙黄）、`destructive`（红）色相固定，不跟主题色走，同样可以淡着用（`bg-success/10 text-success`）。
主题色恰好接近某个语义色时，用图标或文字把两者区分开。

## 派生更多颜色

需要第二种颜色时，从主色偏转色相，比另挑一个更协调：

```css
oklch(from var(--primary) l c calc(h + 55))                /* 相邻色，极光背景就是这么来的 */
color-mix(in oklab, var(--primary) 22%, transparent)       /* 任意浓度 */
```

图表有 `--chart-1` ~ `--chart-5`。

## 两个技术细节

- canvas / WebGL 需要 hex 时用 `usePrimaryColor()`，它会跟着主题更新。主题切换走 View Transition，颜色是异步生效的，自己在 effect 里读一次可能拿到旧值。
- Tailwind 默认等宽字体栈没有中文，中文会落到宋体；CSS 里的 `--font-mono` 已补上雅黑和苹方。
