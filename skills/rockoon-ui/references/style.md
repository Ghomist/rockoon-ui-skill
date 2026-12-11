# 视觉风格

下面是 Rockoon 里反复出现的处理手法。当作调色盘用，不用照单全收；数值都是参考起点。

## 表面与层次

层次靠**细边框 + 极浅投影 + 微小的明度差**，不靠重阴影。

```tsx
"rounded-xl border bg-card shadow-xs"        // 普通的一块
"rounded-2xl border bg-card shadow-sm"       // 更重要的一块
"rounded-lg bg-muted p-1"                    // 凹下去的槽（分段控件、输入区）
```

底层有氛围背景时，前景用半透明底色让它透出一点：大面积 `bg-background/70`，需要安稳阅读的 `bg-card/92`、`bg-sidebar/95`。
内容不一定要装进卡片；留白、分隔线、直接放在背景上都成立。

## 光

主色像光一样出现，是这套风格和普通 shadcn 界面差别最大的地方。一屏有一两处就够。

```tsx
// 主色从一角晕开：放在重点区域（relative overflow-hidden）的最底层
<div aria-hidden className="pointer-events-none absolute inset-0
  bg-[radial-gradient(120%_140%_at_100%_0%,color-mix(in_oklab,var(--primary)_22%,transparent),transparent_60%)]" />

// 装饰性的粗圆环，半出画面
<div aria-hidden className="pointer-events-none absolute -top-16 -right-10 size-64
  rounded-full border-[18px] border-primary/10" />

// 最重要的按钮：同色柔光
"rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30"
```

装饰图形可以换成贴合业务的意象。Rockoon 用球和方块，是因为游戏里就是这些；
音乐应用可以是波形，地图应用可以是等高线。保持线条简单、透明度低即可。

## 主色的浓淡

| 浓度 | 感觉 | 例子 |
|---|---|---|
| 实心 `bg-primary` | 现在就点我 | 主要动作、进度、未读数 |
| `bg-primary/10 text-primary` | 有关联、可辨认 | 图标底、标签、当前项 |
| `border-primary/25` ~ `/40` | 轻轻响应 | 标签描边、悬停边框 |
| `primary/3` ~ `/6` | 几乎看不见 | 背景纹样 |

```tsx
// 图标底块
"flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary"
// 标签
"rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary"
```

## 字

层级主要靠**字重和灰度**拉开，字号跨度不大；真正的大字留给数字和页面主角。

```tsx
"text-xs font-medium tracking-[0.2em] text-primary uppercase"   // 眉题，适合短的拉丁文字
"text-2xl font-semibold tracking-tight"                          // 标题
"text-3xl font-semibold tracking-tight tabular-nums"             // 关键数字，单位用小号灰字
"text-sm font-medium" + "text-xs text-muted-foreground"          // 主文 + 说明
"font-mono text-[11px]"                                          // 路径、版本号、后缀
```

会变化的数字加 `tabular-nums`，避免跳动。中文不太适合拉大字距，眉题用中文时去掉 `tracking` 和 `uppercase`。

## 形状与密度

- 圆角随尺寸变大：小控件 `md`，图标块 `lg`，卡片 `xl`，主视觉 `2xl`，标签和状态用 `full`。
- Rockoon 是桌面工具，偏紧凑（控件 32px 左右，正文 14px）。内容型、触屏或展示型的场景可以放得更松。
- 图标用 lucide 的细线条，通常 16px；播放、停止这类动作图标可以 `fill-current` 填实。

## 状态与反馈

```tsx
// 可点的块：边框染一点主色、投影加深。不移动位置
"transition-[border-color,box-shadow,background-color] duration-150 hover:border-primary/40 hover:bg-accent/40 hover:shadow-md"
// 次要操作平时退后，靠近时显现
"opacity-60 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
// 键盘焦点
"outline-none focus-visible:ring-2 focus-visible:ring-ring"
```

空状态、加载、出错也值得设计：一个淡色图标、一句话，有下一步就给出下一步。

## 容易跑偏的地方

这些会让界面不像 Rockoon，有明确理由时当然可以例外：

- 到处是实心主色，或同时出现好几种强调色
- 暗色用纯黑或接近纯黑的底，配纯白文字
- 高饱和大渐变、厚重的黑色投影、玻璃拟态
- 纯灰（彩度为 0）的中性色和带色相的中性色混用
- 背景纹样比内容还显眼

## 同一风格，不同场景

仓库 [playground](https://github.com/Ghomist/rockoon-ui-skill/tree/main/playground) 里有三个布局完全不同的例子：
侧栏式的启动器、顶栏加看板的项目管理、只有一个圆环的专注计时器。
看它们共享了什么（色调、光、字、动效节奏），不要照搬它们的结构。
