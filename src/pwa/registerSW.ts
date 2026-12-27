/**
 * PWA Service Worker 注册。
 * 仅在生产构建环境注册，避免开发环境旧 SW 缓存污染页面；
 * 本机 localStorage 数据不经过 SW 缓存。
 */
export function registerServiceWorker() {
  if (!import.meta.env.PROD) return;
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

  window.addEventListener('load', () => {
    const swUrl = `${import.meta.env.BASE_URL}sw.js`;
    navigator.serviceWorker.register(swUrl).catch(() => {
      // 注册失败不影响页面使用；离线能力不可用时退回在线访问。
    });
  });
}
