/**
 * 零依赖静态文件服务，用于本地预览 dist/static。
 * 用法：
 *   node scripts/serve-static.mjs --port 4173
 *   node scripts/serve-static.mjs --port 4173 --host 127.0.0.1 --dir dist/static
 *
 * 特性：正确 MIME、SPA 回退到 index.html、防止路径穿越。
 * 仅用于本机预览；数据仍保存在浏览器 localStorage，不依赖云端。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const options = { port: 4173, host: '127.0.0.1', dir: 'dist/static' };
  for (let index = 2; index < argv.length; index += 1) {
    const flag = argv[index];
    const value = argv[index + 1];
    if (flag === '--port') options.port = Number(value);
    else if (flag === '--host') options.host = value;
    else if (flag === '--dir') options.dir = value;
    index += 1;
  }
  return options;
}

const options = parseArgs(process.argv);
// 目录相对当前工作目录解析，便于在解压后的静态产物目录直接运行。
const staticRoot = path.resolve(options.dir);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

function resolveSafePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const resolved = path.normalize(path.join(staticRoot, decoded));
  if (!resolved.startsWith(staticRoot)) return null;
  return resolved;
}

const server = http.createServer((request, response) => {
  const requested = resolveSafePath(request.url || '/');
  if (!requested) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  let filePath = requested;
  let stat = fs.existsSync(filePath) ? fs.statSync(filePath) : null;
  if (stat && stat.isDirectory()) {
    filePath = path.join(filePath, 'index.html');
    stat = fs.existsSync(filePath) ? fs.statSync(filePath) : null;
  }

  if (!stat) {
    // SPA 回退：非文件请求返回 index.html
    const accept = request.headers.accept || '';
    if (accept.includes('text/html') || request.url === '/' || !path.extname(request.url || '')) {
      filePath = path.join(staticRoot, 'index.html');
      stat = fs.existsSync(filePath) ? fs.statSync(filePath) : null;
    }
  }

  if (!stat) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not Found');
    return;
  }

  const mime = MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
  response.writeHead(200, {
    'Content-Type': mime,
    'Content-Length': stat.size,
    'Cache-Control': 'no-store',
  });
  fs.createReadStream(filePath).pipe(response);
});

server.listen(options.port, options.host, () => {
  console.log(`一寻爱记录 静态服务已启动：http://${options.host}:${options.port}/`);
  console.log(`静态目录：${staticRoot}`);
});

server.on('error', (error) => {
  console.error('静态服务启动失败：', error.message);
  process.exit(1);
});
