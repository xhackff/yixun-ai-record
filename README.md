# 一寻爱记录

一个本地优先的个人日常记录应用，重点记录直播时长、直播场次、学舞计划与练习、饮食热量、运动、快递、备忘和自定义习惯，并提供日 / 周 / 月 / 年统计图表与自动总结。

应用名称为「一寻爱记录」。当前版本不包含账号体系、后端数据库或抖音自动同步；所有记录默认保存在当前设备的本机存储中，可通过 JSON 备份导出和恢复。

## 功能

- 直播记录：开播 / 下播时间、自动时长、场次、每日与每周目标、休息日、时长缩短原因，以及可选的观看人数、峰值、点赞、评论、礼物、涨粉等。
- 日常记录：饮食热量、跑步距离、遛狗时长 / 次数 / 距离、快递状态、直播后流程等。
- 学舞记录：练习计划、练习时长、舞段内容、完成状态、周完成率和趋势。
- 自定义习惯：支持打卡、数字、文本、时长类型，可设置单位、目标、图标、颜色和提醒时间。
- 统计分析：日 / 周 / 月 / 年切换，折线图、分类图、汇总指标和文字总结。
- 备忘：记录容易忘记的小事，支持搜索、分类和标签。
- 数据备份：导出 / 导入 JSON 备份文件。
- 多端形态：同一套 React 静态产物可用于 PWA、Android APK 和 Windows Electron 安装包。

## 安装包

最终交付文件包括：

- `一寻爱记录-0.1.4.apk`：Android 安装包，适合 vivo / iQOO 等安卓手机。
- `一寻爱记录-Windows安装包-0.1.4.exe`：Windows 10 / 11 64 位安装程序。
- `一寻爱记录-安卓安装与使用教程.md`
- `一寻爱记录-Windows安装与使用教程.md`

转发交付压缩包包含 Android APK、Windows EXE 和两份平台教程。GitHub 仓库的 `release/` 目录只提供 Android APK 直链，建议在电脑上下载后再传到手机；不建议在手机浏览器中直接下载安装包。Windows EXE、ZIP 和教程通过转发压缩包分发。需要自行构建时可参考下方命令。Android 包当前使用 Debug 签名；若要长期通过同一签名升级，请在本地配置自己的 Release Keystore，不要把密钥提交到公开仓库。

## 本地开发

### 环境要求

- Node.js 22 或兼容的 LTS 版本
- npm
- Android 构建：JDK 17、Android SDK Platform 34、Build-Tools 34.0.0、Gradle 8.9
- Windows 安装包：在 Windows 上构建最稳妥；Linux 交叉构建 NSIS 通常还需要 Wine

### Web / PWA

```bash
npm install
npm run dev
```

生产构建并组装自包含静态目录：

```bash
npm run build
npm run static:assemble
npm run static:serve
```

### Android APK

首次生成 Android 工程：

```bash
npm run build
npm run static:assemble
npm run cap:add:android
npm run cap:sync
```

构建 Debug APK：

```bash
cd android
./gradlew assembleDebug
```

Windows 下使用：

```powershell
cd android
.\gradlew.bat assembleDebug
```

产物通常位于：

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

### Windows EXE

```bash
cd desktop/electron
npm install
npm run dist:win
```

产物通常位于：

```text
desktop/electron/dist/
```

## 数据与隐私

- 记录只保存在本机浏览器 / WebView / Electron 本地存储中。
- 应用不读取抖音账号、密码、验证码或后台数据。
- 当前版本没有云端同步；卸载、清理数据或更换设备前，请先在「统计 → 本机数据备份」导出 JSON。
- 快递单号等字段在界面默认掩码显示，但备份 JSON 仍由用户自行保管。
- 本仓库不包含 `.env`、签名密钥、本机记录、聊天记录或私人账号信息。

## 抖音直播数据说明

当前版本的直播数据为手动录入。若未来要自动读取主播本人的历史直播时长、场次、互动或礼物数据，需要另行建设后端服务、接入抖音开放平台权限，并由主播本人完成授权；同时还会受到接口权限、数据更新时间和可查询范围限制。

## 技术栈

React 19、TypeScript、Vite、Tailwind CSS v4、React Router、Recharts / ECharts、Framer Motion、Capacitor 6、Electron。
