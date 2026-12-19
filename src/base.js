// The address the app is served from, always ending in a slash: "/" on its
// own domain, "/everest/" under a GitHub Pages project URL. Vite sets it from
// `base` in vite.config.js; the Node tests run without Vite and get "/".
export const BASE = import.meta.env?.BASE_URL ?? "/";
