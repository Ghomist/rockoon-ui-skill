#!/usr/bin/env node
/**
 * 把 rockoon-ui 的风格文件（配色 / 动效 CSS、主题 hooks、背景、几个小件）拷进项目，并检查缺的依赖。
 *
 *   node install.mjs <项目根目录> [--src src] [--force] [--dry-run]
 *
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
    "usage: node install.mjs <project-root> [--src src] [--force] [--dry-run]"
  );
  process.exit(positional[0] ? 0 : 1);
}

const root = path.resolve(positional[0]);
const srcDir = path.join(root, option("src", "src"));
const force = flag("force");
const dryRun = flag("dry-run");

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
  const rel = path.relative(templates, file);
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
  "lucide-react",
  "clsx",
  "tailwind-merge",
  "tailwindcss",
  "tw-animate-css"
];
const missingDeps = needed.filter(d => !deps[d]);
if (missingDeps.length) {
  console.log(`\n缺少依赖：\n  pnpm add ${missingDeps.join(" ")}`);
}

// ── 项目约定检查 ─────────────────────────────────────────
for (const [file, hint] of [
  ["lib/utils.ts", "小件用到 shadcn 的 cn()：先 `pnpm dlx shadcn@latest init`"],
  ["components/ui/tooltip.tsx", "AccentPicker 用到 tooltip：`pnpm dlx shadcn@latest add tooltip`"]
]) {
  if (!fs.existsSync(path.join(srcDir, file))) console.log(`\n没有 ${file}。${hint}`);
}

console.log(`
下一步：
  1. 入口 CSS 里 @import "./styles/rockoon-ui.css"（已包含 tailwindcss 与 tw-animate-css，去掉重复的引入和旧的颜色变量）
  2. 根组件里按需调用 useDarkMode(mode)、useAccent(id)、useEffect(() => watchWindowActivity(), [])
  3. 页面怎么搭由你的业务决定；风格参考 SKILL.md 与 references/
`);
