---
name: rockoon-ui
description: Rockoon 的视觉风格参考（React + shadcn/ui + Tailwind v4）：由一个色相推出整套配色、淡主色点缀、克制的层次与光晕、快出慢停的动效、极淡的氛围背景。只提供风格、色彩、动效上的提示和可选素材，不规定页面结构，布局由你按业务场景自由设计。用于：想让界面带上 Rockoon 的观感、给应用配主题色 / 暗色、加进场与切换动效、加氛围背景。Triggers: "rockoon 风格", "rockoon-ui", "像 Rockoon 那样的界面 / 配色 / 动效"。
---

# rockoon-ui

这是一份**风格参考，不是布局规范**。页面分几栏、用不用侧栏和卡片、信息怎么组织、组件怎么拆，
都由你根据业务场景决定。大胆设计，只要最后看起来和 Rockoon 是一家的就行。

用户的要求和项目已有的约定优先于这里的任何一条。

## 气质

**安静、清爽、有一点空气感。** 大面积近乎中性的底色，一个主色在少数地方亮起来，背景里有若有若无的光。
动效轻快，来得快、停得柔。

## 最能认出 Rockoon 的几点

不必全用，挑适合场景的：

1. **一个色相染全局。** 背景、边框、灰字都带一点主色的冷暖；换主题色时，整个界面的氛围跟着变。
2. **主色淡着用。** 10% 主色底 + 主色图标或文字是最常见的点缀；实心主色留给最重要的那个动作。
3. **重点处有光。** 主按钮带同色的柔和投影，重点区域有主色从一角晕开。
4. **数字有存在感。** 大号、紧字距、等宽数字，旁边配小号灰字说明。
5. **选中态会滑动。** 底块从旧位置滑到新位置，而不是一处灭、一处亮。
6. **内容依次浮现。** 间隔很短，像一口气铺开。
7. **背景有氛围但不抢眼。** 极淡的光晕、等距方块、点阵，慢到几乎察觉不到在动。

## 参考

按需要读，写法都是起点，可以改：

- [references/style.md](references/style.md)：表面、光、字体、形状、强调，附代码片段
- [references/color.md](references/color.md)：配色怎么推出来、主题色、明暗、派生色
- [references/motion.md](references/motion.md)：节奏、现成的动效类、背景、卡顿时看哪里

## 可选素材

```bash
node <skill>/scripts/install.mjs <项目根>   # 不覆盖已有文件；--dry-run 先看看
```

| 文件 | 内容 |
|---|---|
| `styles/rockoon-ui.css` | 配色 token（兼容 shadcn 变量名）、8 个主题色、动效类 |
| `lib/rockoon-ui/theme.ts` | `useDarkMode` `useAccent`（切换时整页淡化）、`usePrimaryColor`（给 canvas 取色） |
| `lib/rockoon-ui/activity.ts` | 窗口不在前台时暂停背景动效 |
| `lib/rockoon-ui/count-up.ts` | `useCountUp` 数字滚动 |
| `components/rockoon-ui/` | `AppBackground`（极光 / 方块 / 点阵）、`SlidingIndicator`、`AccentPicker`、`StatusDot` |

最关键的是 `rockoon-ui.css`：有了它，普通的 shadcn 组件就已经是这个色调。其余都可以不用，或者自己重写。
不是 React 项目也可以只拿 CSS。

## 只有三点请留意

- 颜色尽量走 token（`bg-primary/10`、`text-muted-foreground`），这样换主题色和暗色时不会露馅。
- 文字对比度和键盘焦点不要为了好看牺牲掉。
- 尊重系统的「减少动态效果」（自带的动效类已处理）。
