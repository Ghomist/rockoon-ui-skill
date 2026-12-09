# 验证与常见坑

## 每次改完

1. **类型检查**：`tsc --noEmit`（`strict` + `noUnusedLocals` + `noUnusedParameters`，未使用的 import 会直接失败）。
2. **跑起来看**：至少看 浅色 / 深色 / 一个非默认主题色 / 侧栏收起 四种状态。
3. 只格式化自己改过的文件（对整个目录跑 prettier / gofmt 会顺带改动大量无关文件、甚至换行符）。

## 无头截图（不打扰正在开着的应用）

构建产物 + 无头浏览器即可：

```bash
pnpm build && npx vite preview --port 1431 --strictPort &
msedge --headless=new --disable-gpu --window-size=1200,760 --virtual-time-budget=4000 \
  --screenshot=out.png "http://localhost:1431/?route=/settings&theme=dark"
```

- 用查询参数把应用带到要看的状态（路由、明暗、主题色），见 playground 的 `main.tsx`。
- 要点击 / 切页 / 读 DOM：用 `--remote-debugging-port` + CDP（`Runtime.evaluate`、`Page.captureScreenshot`）。
- **不要用屏幕坐标截图**（会截到挡在前面的其它窗口）。

### Wails 应用在浏览器里跑

只起 vite（`pnpm dev`），在页面脚本执行前注入假的 Wails 全局对象（CDP 的
`Page.addScriptToEvaluateOnNewDocument`，或 dev 专用的一段 `<script>`）：

```js
window.runtime = { EventsOnMultiple: () => () => {}, EventsOff() {}, WindowIsMaximised: async () => false,
                   WindowMinimise() {}, WindowToggleMaximise() {}, Quit() {} /* 按需补 */ };
window.go = { app: { App: { AppVersion: async () => "0.0.0-dev", ReadOptions: async () => ({ /* 合理的默认值 */ }) } } };
```

按需让读取类方法返回合理的默认值（返回 null 很可能让页面崩）。平台层写得薄，需要假的东西就少。

想截真实窗口：`WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9223 wails dev`（Windows / WebView2），
再连 `http://127.0.0.1:9223/json`。单实例锁会把新启动的进程转发给用户已开的应用——别关用户的。

## 常见坑

| 现象 | 原因 / 解决 |
|---|---|
| 组件里的 Tailwind 类不生效（尺寸、颜色缺一部分） | Tailwind v4 自动扫描**会跳过 .gitignore 里的文件**。生成 / 拷贝进来且被忽略的目录要在 CSS 里 `@source "./path"` |
| 改了 store 没反应 / 卡在开屏 | HMR 后出现两份同一模块（一份带 `?t=`），状态写到了另一份上。检查 `performance.getEntriesByType("resource")` 里有无重复 URL，重启 dev server |
| 明暗切换中间帧颜色错乱 | 同一帧开了两个 View Transition。用 `runInTransition` 合并 |
| canvas 颜色不跟主题 | effect 里读变量时 View Transition 回调还没执行；用 `usePrimaryColor`（MutationObserver） |
| 改了偏好，SchemaForm 不更新 | SchemaForm 不订阅 store，调用方要用 selector 订阅这个值 |
| 列表动画结束后卡片 hover 上浮失效 | 动画 fill-mode 用了 `both`，改 `backwards` |
| 切页时滚动条闪一下 | 进场 transform 往下 / 放大，改成缩小 / 向上 / 向左 |
| 选中指示器不出现 | 新加的可选中条目没带 `data-active` |
| 弹窗被内容撑宽 | 内容区要 `min-w-0`（flex 子项默认 `min-width:auto`） |
| bundle 突然大了几百 KB | `import * as X from "lucide-react"` 之类的整包导入 |
| 数字输入框把 `NaN` 写进配置 | 清空 / 非法输入时不写回（SchemaForm 已处理） |
| 下拉选完值变成字符串 | Radix Select 只认字符串，原值是数字要转回（SchemaForm 已处理） |
| Dialog 控制台告警缺 Description | Radix 要求有 `DialogDescription`，没有可见描述时放一个 `sr-only` 的 |
| 长页面滚动卡顿 | sticky 半透明页头 / backdrop-blur / 大半径 filter blur / 选中态改字重，见 motion.md「WebView 性能」 |
| 无边框窗口某个按钮点不动 | 它在拖拽区里且不是 button/a/input 等标签，加 `data-no-drag` |
