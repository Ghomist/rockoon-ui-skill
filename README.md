# rockoon-ui-skill

一套 **React + shadcn/ui + Tailwind v4 + zustand** 应用型前端的样式设计参考、预制组件与可运行示例，
提炼自 [Rockoon](https://github.com/Ghomist/Rockoon)（Go + Wails 的桌面启动器）的界面实践；网页应用同样适用。

同时也是一个 [Claude Code skill](https://docs.claude.com/en/docs/claude-code/skills)：装上之后，让 AI 写界面时自动遵守这套规范、复用这些组件。

| 概览页 | 列表页（深色） | 设置页（樱花主题色） |
|---|---|---|
| ![home](docs/screenshots/home.png) | ![library](docs/screenshots/library.png) | ![settings](docs/screenshots/settings.png) |

## 里面有什么

- **主题 token**：只靠 `--h / --c / --nc` 三个变量推出全部 oklch 颜色；8 个主题色预设；明暗 + 主题色切换走 View Transition 整页淡化。
- **应用骨架**：可收起侧栏（滑动选中指示器、分组标题、徽标）、固定页头 + 只滚内容区的页面骨架、背景层，可选的无边框窗口标题栏（默认对接 Wails v2，窗口适配器可换 Electron / Tauri）。
- **页面模式**：列表页（`ListPage` + `ListRow` + 工具栏 + 空状态）、表单页（`ScrollPage` + `FormSection` + 声明式 `SchemaForm` + 滚动目录）、概览页（`Tile` / `StatTile`）。
- **反馈**：`message.*`（sonner）与 `dialog.*` / `await dialog.confirm()`（zustand store + 全局宿主，支持异步确认）。
- **动效与 WebView 性能**：切页、依次浮现、背景漂移；窗口失焦自动暂停；不用 backdrop-blur / 大半径模糊、选中态不改字重等实测过的滚动性能规则。
- **踩坑记录**：Tailwind v4 跳过 gitignore 文件、HMR 双份 store、View Transition 互相打断……

## 目录

```
skills/rockoon-ui/
  SKILL.md              # skill 入口：硬规则、骨架、新页面清单
  references/           # 分主题的设计参考（token、布局、组件、反馈、动效、状态、桌面、验证）
  templates/            # 可直接拷进项目的组件 / hooks / CSS
  scripts/install.mjs   # 把模板拷进项目，并列出缺的依赖和 shadcn 组件
playground/             # 用 install.mjs 装好模板的示例应用（Vite）
```

## 使用

### 作为 Claude Code skill

```bash
# 个人级（所有项目可用）
git clone https://github.com/Ghomist/rockoon-ui-skill
cp -r rockoon-ui-skill/skills/rockoon-ui ~/.claude/skills/
# 或项目级：拷到 <项目>/.claude/skills/rockoon-ui
```

之后在对话里提到「按 rockoon-ui 的风格加一个设置页」之类即可触发；也可以 `/rockoon-ui` 显式调用。

### 直接拷组件

```bash
node skills/rockoon-ui/scripts/install.mjs <你的项目> [--desktop]
```

- 需要项目已 `shadcn init`（new-york）且配好 `@/* → src/*` 别名。
- 默认不覆盖已有文件；`--force` 覆盖；`--desktop` 额外带上无边框窗口标题栏和窗口适配器（Wails v2）。
- 脚本会打印缺少的 npm 依赖和 `shadcn add` 命令。

### 跑示例

```bash
cd playground
pnpm install
pnpm dev        # http://localhost:1430 ，支持 ?route=/library&theme=dark&accent=rose
pnpm build      # 同步模板 + tsc 类型检查 + 构建
```

## 技术栈

React 18 · TypeScript（strict）· shadcn/ui new-york（`radix-ui` 单包）· Tailwind CSS v4 · tw-animate-css · zustand 4 · react-router 7 · lucide-react · sonner · （可选）Wails v2

## License

MIT
