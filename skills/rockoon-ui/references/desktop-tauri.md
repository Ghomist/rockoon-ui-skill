# 桌面应用（Tauri 2，可选）

普通网页应用可以跳过这一篇。Electron 的思路相同（drag region 换成 `-webkit-app-region: drag`）。

## 自定义标题栏

`tauri.conf.json` 窗口 `"decorations": false`，然后用 `TitleBar`（`install.mjs --desktop`）。

- **`data-tauri-drag-region` 不会继承**：header 以及里面每一层要拖的容器都要自己带。按钮、下拉不带。
- logo / 文字加 `pointer-events-none`，不挡拖拽。
- capabilities 需要：`core:window:allow-start-dragging`、`allow-minimize`、`allow-toggle-maximize`、`allow-close`、`allow-is-maximized`（以及 `onResized` 需要的事件权限，`core:default` 一般已含）。
- 窗口按钮用 ghost + `icon-sm`，与其它图标按钮同一套；只有关闭按钮悬停红。最大化状态监听 `onResized` 切换图标。
- **macOS**：`tauri.macos.conf.json` 用 `"titleBarStyle": "Overlay", "hiddenTitle": true`，保留系统红绿灯；标题栏左侧让出 `pl-21`，不画自己的窗口按钮。

## 桌面手感

- 屏蔽 WebView 右键菜单：`document.addEventListener("contextmenu", e => e.preventDefault())`（开发时保留方便调试）。
- `body { user-select: none }`，输入框和 `.selectable` 例外（CSS 已带）。
- 用 `MemoryRouter`，当前路由存偏好。
- 启动时窗口先隐藏（`"visible": false`），首屏渲染完再 `show()`，避免白屏闪烁。
- 隐藏 / 最小化时动效全停（`watchWindowActivity`），WebView2 还可以在 Rust 侧把内存目标调低。

## IPC 不卡界面

- Rust 侧：做 IO、等待、起进程的 command 一律 `async`（`#[command(async)]` 或 `async fn`）。**同步 command 跑在主线程**，执行期间整个窗口冻结。
- 前端：长任务两段式——先快速校验返回，再 `start` 返回 task id，进度通过事件推送，`cancel(taskId)` 取消。弹窗先渲染出来再发 IPC（`setTimeout(0)` 让出一帧）。
- 进度事件用 rAF 节流再 setState。
- 二进制数据：Rust 返回 `tauri::ipc::Response`（前端拿 `ArrayBuffer`），别转成 `number[]` JSON。
- 文件系统访问全部走后端 command，前端不直接碰路径以外的东西。

## 多窗口

- 同一个 `index.html`，用查询参数分流（`?window=editor`），`main.tsx` 里 `lazy()` 各自的根组件——每个窗口只加载自己的代码。
- 每个窗口都要：调 `useDarkMode` / `useAccent`、挂 `GlobalDialogHost` + `AppToaster`。
- 从属窗口对共享偏好**只读**（监听 `storage` 事件），不写回。

## 平台判断

`isMac` / `isWindows`（`lib/rockoon-ui/platform`）用于 UI 分支；`inTauri` 用于在浏览器预览时跳过窗口 API。
平台不支持的功能：侧栏条目、设置项、整个分区都直接不渲染，而不是灰掉。
