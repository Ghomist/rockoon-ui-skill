#!/usr/bin/env node
/**
 * 把 rockoon-ui 的模板拷进一个 React + shadcn 项目，并检查缺的依赖 / shadcn 组件。
 *
 *   node install.mjs <项目根目录> [--src src] [--desktop] [--force] [--dry-run]
 *
 * - --desktop：额外拷贝桌面壳组件（templates/desktop/，自定义标题栏 + 窗口按钮，需要 @tauri-apps/api）。
 * - 默认不覆盖已存在的文件（项目里改过的版本优先）；--force 覆盖。
 * - 模板里的导入用 `@/` 别名（shadcn 的默认约定），项目需配好 `@/* -> src/*`。
 * - 只打印需要安装的东西，不替你跑 pnpm / shadcn。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const templates = path.resolve(here, "../templates");

const args = process.argv.slice(2);
const flag = name => args.includes(`--${name}`);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const positional = args.filter(
  (a, i) => !a.startsWith("--") && args[i - 1] !== "--src"
);

if (!positional[0] || flag("help")) {
  console.log(
    "usage: node install.mjs <project-root> [--src src] [--desktop] [--force] [--dry-run]"
  );
  process.exit(positional[0] ? 0 : 1);
}

const root = path.resolve(positional[0]);
const srcDir = path.join(root, option("src", "src"));
const force = flag("force");
const dryRun = flag("dry-run");
const desktop = flag("desktop");

if (!fs.existsSync(path.join(root, "package.json"))) {
  console.error(`✗ ${root} 下没有 package.json`);
  process.exit(1);
}

// ── 拷贝模板 ─────────────────────────────────────────────
const walk = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });

let copied = 0;
let skipped = 0;
for (const file of walk(templates)) {
  let rel = path.relative(templates, file);
  const parts = rel.split(path.sep);
  // templates/desktop/** 只在 --desktop 时拷贝，去掉 desktop/ 前缀落到同样的位置
  if (parts[0] === "desktop") {
    if (!desktop) continue;
    rel = parts.slice(1).join(path.sep);
  }
  const dest = path.join(srcDir, rel);
  const exists = fs.existsSync(dest);
  if (exists && !force) {
    skipped++;
    console.log(`  skip  ${path.relative(root, dest)}（已存在，--force 覆盖）`);
    continue;
  }
  if (!dryRun) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(file, dest);
  }
  copied++;
  console.log(`  ${exists ? "over" : "add "}  ${path.relative(root, dest)}`);
}
console.log(
  `\n${dryRun ? "[dry-run] " : ""}拷贝 ${copied} 个文件，跳过 ${skipped} 个。`
);

// ── 依赖检查 ─────────────────────────────────────────────
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
const needed = [
  "react-router-dom",
  "zustand",
  "sonner",
  "lucide-react",
  "radix-ui",
  "class-variance-authority",
  "clsx",
  "tailwind-merge",
  "tailwindcss",
  "@tailwindcss/vite",
  "tw-animate-css",
  ...(desktop ? ["@tauri-apps/api"] : [])
];
const missingDeps = needed.filter(d => !deps[d]);
if (missingDeps.length) {
  console.log(`\n缺少依赖：\n  pnpm add ${missingDeps.join(" ")}`);
}

// ── shadcn 组件检查 ──────────────────────────────────────
// 模板用到的 shadcn 组件（new-york 风格，radix-ui 单包）
const primitives = [
  "badge",
  "button",
  "card",
  "dialog",
  "hover-card",
  "input",
  "label",
  "select",
  "separator",
  "slider",
  "switch",
  "tooltip"
];
let uiDir = path.join(srcDir, "components/ui");
const componentsJson = path.join(root, "components.json");
if (fs.existsSync(componentsJson)) {
  const alias = JSON.parse(fs.readFileSync(componentsJson, "utf8")).aliases?.ui;
  if (alias?.startsWith("@/")) uiDir = path.join(srcDir, alias.slice(2));
} else {
  console.log("\n没有 components.json：先 `pnpm dlx shadcn@latest init`（style 选 new-york）。");
}
const missingUi = primitives.filter(
  p => !fs.existsSync(path.join(uiDir, `${p}.tsx`))
);
if (missingUi.length) {
  console.log(`\n缺少 shadcn 组件：\n  pnpm dlx shadcn@latest add ${missingUi.join(" ")}`);
}
const buttonFile = path.join(uiDir, "button.tsx");
if (fs.existsSync(buttonFile) && !fs.readFileSync(buttonFile, "utf8").includes("icon-sm")) {
  console.log(
    "\nbutton.tsx 没有 `icon-sm` 尺寸（老版本 shadcn）：重新 `shadcn add button` 或手动补上 size 变体。"
  );
}

console.log(`
下一步：
  1. 入口 CSS 换成 / 引入 src/styles/rockoon-ui.css（它已包含 tailwindcss、tw-animate-css、sonner 样式）
  2. 根组件挂 <AppToaster theme=…/> 和 <GlobalDialogHost />，调用 useDarkMode / useAccent，
     并 useEffect(() => watchWindowActivity(), [])
  3. 按 SKILL.md 的「应用骨架」搭 [TitleBar] + AppSidebar + main
`);
