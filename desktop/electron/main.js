/**
 * 一寻爱记录 · Electron 桌面壳（最小原生外壳）
 *
 * 主进程在本机 127.0.0.1 启动零依赖静态服务，加载 dist/static；
 * 窗口标题固定为「一寻爱记录」，启用单实例锁。
 * 业务页面仍是 web 构建产物，本文件不引入业务逻辑。
 */
const { app, BrowserWindow, dialog, shell } = require('electron');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function resolveStaticDir() {
  // 开发态：工程根 / dist/static；打包态：resources/static（electron-builder extraResources）
  const devDir = path.join(__dirname, '..', '..', 'dist', 'static');
  if (fs.existsSync(devDir)) return devDir;
  return path.join(process.resourcesPath || '', 'static');
}

function createStaticServer() {
  const staticDir = resolveStaticDir();
  const server = http.createServer((request, response) => {
    const decoded = decodeURIComponent((request.url || '/').split('?')[0]);
    const resolvedStaticDir = path.resolve(staticDir);
    let filePath = path.normalize(path.join(resolvedStaticDir, decoded));
    const isInsideStaticDir =
      filePath === resolvedStaticDir ||
      filePath.startsWith(`${resolvedStaticDir}${path.sep}`);

    if (!isInsideStaticDir) {
      response.writeHead(403);
      response.end('Forbidden');
      return;
    }
    let stat = fs.existsSync(filePath) ? fs.statSync(filePath) : null;
    if (stat && stat.isDirectory()) {
      filePath = path.join(filePath, 'index.html');
      stat = fs.existsSync(filePath) ? fs.statSync(filePath) : null;
    }
    if (!stat) {
      filePath = path.join(staticDir, 'index.html');
      stat = fs.existsSync(filePath) ? fs.statSync(filePath) : null;
    }
    if (!stat) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Not Found');
      return;
    }
    const mime = MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    response.writeHead(200, { 'Content-Type': mime, 'Content-Length': stat.size, 'Cache-Control': 'no-store' });
    fs.createReadStream(filePath).pipe(response);
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    // 固定端口才能让桌面壳的 localStorage 来源保持稳定；随机端口会导致每次启动像换了一台设备。
    const port = Number(process.env.YIXUN_DESKTOP_PORT) || 4317;
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

let mainWindow = null;

function createWindow(server) {
  const port = server.address().port;
  mainWindow = new BrowserWindow({
    width: 420,
    height: 860,
    minWidth: 360,
    minHeight: 640,
    title: '一寻爱记录',
    icon: path.join(__dirname, 'build', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  mainWindow.setMenuBarVisibility(false);
  mainWindow.loadURL(`http://127.0.0.1:${port}/index.html`);
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady()
    .then(async () => {
      const server = await createStaticServer();
      createWindow(server);
      app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow(server);
      });
    })
    .catch((error) => {
      dialog.showErrorBox(
        '一寻爱记录启动失败',
        '本地数据服务未能启动。请关闭其他正在运行的「一寻爱记录」窗口后重试；若仍失败，请重启电脑。',
      );
      app.quit();
      throw error;
    });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
