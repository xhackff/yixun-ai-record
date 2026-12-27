/**
 * 组装自包含静态目录 dist/static：
 * - dist/output 的全部同源文件（index.html、manifest、sw.js、图标、routes.json）
 * - dist/output_resource/assets 的 JS/CSS 合并到 dist/static/assets
 *
 * 这样 index.html 中引用的 /assets/... 在静态服务根路径即可命中。
 * 零第三方依赖，仅使用 Node 内置 fs/path。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const outputDir = path.join(dist, 'output');
const resourceDir = path.join(dist, 'output_resource');
const staticDir = path.join(dist, 'static');

function copyRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

if (!fs.existsSync(outputDir)) {
  console.error('未找到 dist/output，请先执行 npm run build。');
  process.exit(1);
}

fs.rmSync(staticDir, { recursive: true, force: true });
fs.mkdirSync(staticDir, { recursive: true });

copyRecursive(outputDir, staticDir);

const resourceAssets = path.join(resourceDir, 'assets');
if (fs.existsSync(resourceAssets)) {
  copyRecursive(resourceAssets, path.join(staticDir, 'assets'));
}

const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else files.push(path.relative(staticDir, full));
  }
}
walk(staticDir);

console.log(`dist/static 组装完成，共 ${files.length} 个文件：`);
for (const file of files.sort()) console.log(`  ${file}`);
