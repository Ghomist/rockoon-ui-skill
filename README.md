# rockoon-ui-skill

[Rockoon](https://github.com/Ghomist/Rockoon) 的视觉风格参考，做成了一个 [Claude Code skill](https://docs.claude.com/en/docs/claude-code/skills)。
技术栈是 React + shadcn/ui + Tailwind v4。

它只讲**风格、色彩和动效**，不规定页面结构：agent 按业务场景自由设计布局，观感上和 Rockoon 保持一家。

下面三个示例的布局完全不同，用的是同一套风格：

| 启动器 | 看板（深色，emerald） | 专注计时（rose） |
|---|---|---|
| ![launcher](docs/screenshots/launcher.png) | ![board](docs/screenshots/board.png) | ![focus](docs/screenshots/focus.png) |

## 内容

```
skills/rockoon-ui/
  SKILL.md               # 气质、最有辨识度的几点、素材清单
  references/
    style.md             # 表面、光、字、形状、强调
    color.md             # 一个色相推出整套配色、主题色、明暗
    motion.md            # 节奏、动效类、氛围背景、卡顿排查
  templates/             # 可选素材：CSS、主题 hooks、背景、几个小件
  scripts/install.mjs    # 把素材拷进项目
playground/              # 三个示例场景
```

## 使用

作为 skill：

```bash
git clone https://github.com/Ghomist/rockoon-ui-skill
cp -r rockoon-ui-skill/skills/rockoon-ui ~/.claude/skills/     # 或 <项目>/.claude/skills/
```

然后说「用 rockoon 的风格做一个……」。

只要素材：

```bash
node skills/rockoon-ui/scripts/install.mjs <你的项目>     # 不覆盖已有文件，--force 覆盖
```

看示例：

```bash
cd playground && pnpm install && pnpm dev
# http://localhost:1430/?scene=board&theme=dark&accent=emerald
# scene: launcher | board | focus
```

## License

MIT
