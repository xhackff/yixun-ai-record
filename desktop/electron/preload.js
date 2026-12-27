/**
 * 预加载脚本：保持上下文隔离，不向页面暴露 Node 能力。
 * 页面数据仅保存在浏览器 localStorage。
 */
window.addEventListener('DOMContentLoaded', () => {
  document.title = '一寻爱记录';
});
