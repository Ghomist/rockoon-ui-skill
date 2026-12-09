# 提示与弹窗

## 选哪个

| 场景 | 用 |
|---|---|
| 操作结果（保存成功、已复制、已删除） | `message.success` |
| 可恢复的失败（网络错误、文件被占用） | `message.error(text, { description })` |
| 后台进度（下载、导入） | `message.loading` → `update` → `destroy` / 改 success；或 `message.promise` |
| 需要用户做决定（覆盖？删除？重启？） | `await dialog.confirm(...)` |
| 必须读到的错误（游戏文件损坏、无法启动） | `dialog.error({ ..., confirmText })` |
| 多步骤 / 复杂输入 | 专门的 `<Dialog>` 组件（受控 open），不要塞进 dialog store |
| 长时间、可取消的任务 | 专门的进度弹窗或「下载」页面，不要用 toast 承载取消 |

原则：**能 toast 就不弹窗**。弹窗会打断用户；静默成功的后台检查（比如启动时检查更新且已是最新）什么都不提示。

## message（sonner）

```ts
message.success("已保存");
message.error("保存失败", { description: err.message });
const t = message.loading("下载中 0%");   // 不会自己消失
t.update(`下载中 ${p}%`);
t.destroy(); message.success("完成");
message.promise(task(), { loading: "处理中…", success: "完成", error: e => `失败：${e}` });
```

- 整条 toast 点击即关闭（AppToaster 转发到关闭按钮），右上角、带图标的 richColors。
- 频繁的进度更新要节流（rAF 或 ≥100ms），否则 toast 重渲染会抢主线程。

## dialog（store + GlobalDialogHost）

```ts
// 问一句
if (!(await dialog.confirm({ title: "删除地图？", content: "无法撤销。", confirmText: "删除",
  cancelText: "取消", destructive: true }))) return;

// 带异步处理：确认按钮转圈，返回 false 不关（比如校验失败）
dialog.info({
  title: "同步数据", confirmText: "开始", cancelText: "取消",
  onConfirm: async () => { const ok = await sync(); if (!ok) { message.error("失败"); return false; } }
});

// 纯内容弹窗（没有按钮就没有页脚）
dialog.create({ title: "选择按键", className: "max-w-2xl", content: () => <KeyPicker ... /> });
```

- 变体：`default / info / success / warning / error`，标题前带对应颜色的图标（info 用主色，其余用状态色）。
- `content` 是字符串时按描述文字渲染（保留 `\n` 换行）；是函数时每次 host 重渲染都会重新调用（可以读最新值）。
- `dismissible: false`：不能点遮罩 / Esc 关（进行中的关键操作）。
- `onClose` 无论怎么关都会调用。
- 在 React 之外（service、工具函数）也能直接调用：store 是全局的。
- 多窗口：每个窗口都挂 `GlobalDialogHost` 和 `AppToaster`，否则那个窗口里调了没反应。

## 文案

- 标题是问题或结论：「删除 3 个文件？」「更新失败」。按钮写动作：「删除」「重试」，而不是「确定」。
- 不要感叹号，不要口语化（「啦」「哦」）。
- 错误信息给出下一步：「网络连接失败，请检查代理设置后重试」。
