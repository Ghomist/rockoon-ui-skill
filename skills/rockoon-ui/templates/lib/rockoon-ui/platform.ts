/** 运行在 Tauri WebView 里（而不是普通浏览器 / vite 预览）。窗口 API 调用前先判断 */
export const inTauri =
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";

export const isMac = /Mac OS X|Macintosh/.test(ua);
export const isWindows = /Windows/.test(ua);
export const isLinux = !isMac && !isWindows && /Linux/.test(ua);
