# Electron 桌面壳说明

本目录是「一寻爱记录」的最小 Electron 外壳源码，**不包含业务依赖**；业务页面来自工程根目录 `dist/static` 的 web 构建产物。

## 文件

- `main.js`：主进程。启动本机 `127.0.0.1` 静态服务，加载 `dist/static/index.html`；单实例锁；窗口标题固定「一寻爱记录」。
- `preload.js`：预加载脚本，保持上下文隔离，不向页面暴露 Node 能力。
- `build/icon.ico`：窗口/安装包图标（由 `public/icon-512.png` 生成）。
- `package.json`：Electron 与 electron-builder 依赖、Windows NSIS 打包配置。

## 本地运行（开发态）

在工程根目录先完成 web 构建：

```bash
npm install
npm run build
npm run static:assemble
```

然后进入本目录：

```bash
cd desktop/electron
npm install
npm start
```

## 打包 Windows 安装包（仅在 Windows 本机执行）

```bash
cd desktop/electron
npm install
npm run dist:win
```

electron-builder 默认输出在 `desktop/electron/dist/`（NSIS 安装包与 unpacked 目录）。

### 已知限制

- 云 Linux 环境未下载 Electron / electron-builder，也未交叉编译 Windows 安装包；Windows 安装包需在 Windows 本机生成。
- 打包前需确保工程根目录 `dist/static` 存在；`extraResources` 会把它复制到应用资源目录 `resources/static`。
- 页面数据只保存在应用内置 WebView 的 localStorage，卸载应用会清除；当前版本无导出/导入备份。
