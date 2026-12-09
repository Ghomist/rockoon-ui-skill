# 桌面壳（Wails v2，可选）

普通网页应用可以跳过这一篇。Rockoon 3.x 是 **Go + Wails v2**（2.x 是 Tauri，已迁走）；
这里以 Wails 为准，Electron / Tauri 只需要换窗口适配器。

## 原则：界面不直接依赖壳

所有壳相关的 API 收进一个薄薄的平台层，组件和 store 只 import 平台层：

```
src/platform/window.ts   最小化 / 最大化 / 关闭 / 居中、文件拖入、深链
src/platform/events.ts   listen(event, handler) → unlisten
src/platform/dialog.ts   打开 / 保存文件对话框
src/platform/shell.ts    open(url) 用系统浏览器打开
src/platform/app.ts      getVersion()、convertFileSrc(path)
src/backend/index.ts     业务命令（Go 绑定方法），组件不直接调 window.go.*
```

平台层的函数签名可以模仿上一个壳（Rockoon 保留了 Tauri 风格的 `getCurrentWindow()`、`listen()`），
迁移时组件里只改 import 路径。模板里的 `lib/rockoon-ui/window-host.ts` 就是窗口这一块的适配器：
默认读 Wails 注入的 `window.runtime`，浏览器预览时为 null（窗口按钮不渲染）。

## 无边框标题栏

Go 侧：

```go
wails.Run(&options.App{
    Frameless: true,
    Mac: &mac.Options{ TitleBar: mac.TitleBarHiddenInset() }, // macOS 保留红绿灯
    // CSSDragProperty / CSSDragValue 默认就是 --wails-draggable: drag
})
```

前端用 `TitleBar`（`install.mjs --desktop`）：

- header 上标 `data-drag-region`。`rockoon-ui.css` 把它映射成 `--wails-draggable: drag`（会继承），
  里面的 `button / a / input / select / textarea / [role=button] / [data-no-drag]` 自动 `no-drag`。
  新加的可交互元素如果不是这些标签（比如 div 做的下拉触发器），加 `data-no-drag`。
- logo、文字 `pointer-events-none`。
- 窗口按钮 ghost + `icon-sm`，只有关闭悬停红；最大化状态在 resize 时重新查询（Wails 没有专门的事件，WebView 的 `resize` 就够）。
- 关闭按钮默认 `runtime.Quit()`。要走 Go 侧收尾（隐藏到托盘、保存状态）时：
  `setWindowHost(wailsWindowHost({ close: () => WindowClose() }))`，`WindowClose` 是你的 Go 绑定方法。
- macOS：左侧让出 `pl-21`，不画自己的窗口按钮。

Electron：`-webkit-app-region` 也已写在同一条 CSS 里（它不继承，但规则直接命中各元素）；
Tauri：用 `data-tauri-drag-region` 属性或 `startDragging()`，适配器包一层 `getCurrentWindow()`。

## 桌面手感

- 屏蔽 WebView 右键菜单：`document.addEventListener("contextmenu", e => e.preventDefault())`（开发时保留方便调试）。
- `body { user-select: none }`，输入框和 `.selectable` 例外（CSS 已带）。
- `MemoryRouter`，当前路由存偏好、启动时恢复。
- 窗口失焦 / 最小化时动效全停（`watchWindowActivity`）。

## 和后端打交道

- Wails 的 Go 绑定方法本身在 goroutine 里执行，不会冻结界面；但前端仍要把长任务做成
  「开始 → 进度事件（`EventsEmit` / `listen`）→ 完成 / 取消」，不要 `await` 一个跑几十秒的调用。
- 进度事件先用 rAF 节流再 setState。
- 本地文件给 `<img>` / `<audio>` 用：Wails 的 AssetServer 挂一个自定义 Handler（Rockoon 是
  `/__local_file?path=...`），前端用 `convertFileSrc(path, cacheKey?)` 拼 URL；文件变了换 cacheKey。
- 文件拖入：`OnFileDrop`（需开启 `DragAndDrop.EnableFileDrop`），平台层包成 `onFileDrop(cb) → off`。
- 深链（`app://...`）：启动参数由 Go 收集，前端启动时取一次，运行中通过事件推送；两条路径汇到同一个处理函数，注意去重。
- 文件系统一律走后端方法，前端不自己拼路径去读写。

## 单窗口

Wails v2 只有一个窗口。需要独立窗口的重功能（Rockoon 的 TAS 编辑器）拆成独立程序 / 仓库，
而不是在一个 WebView 里硬塞多窗口。如果换了支持多窗口的壳：每个窗口都要调 `useDarkMode` / `useAccent`，
都要挂 `GlobalDialogHost` + `AppToaster`；从属窗口对共享偏好只读（监听 `storage` 事件），不要整份写回。

## WebView 性能

见 [motion.md](motion.md#webview-性能) —— 模糊、合成层、字重切换这几条在桌面 WebView 里尤其明显。
