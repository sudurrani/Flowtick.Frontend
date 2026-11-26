import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

// Content-Security-Policy for production builds. The sign-in token lives in browser storage (README, Step 4 >
// Auth), so the main defence is that no script other than our own bundle can ever run on the page:
// injected <script> tags, inline handlers and third-party scripts are all blocked.
// Not added in development, where Vite's dev server needs inline scripts for hot reload.
// If the app is served by a web server that can send headers, send the same policy as a header too
// (a header can also set frame-ancestors, which a <meta> tag cannot).
function contentSecurityPolicy(apiBaseUrl: string): Plugin {
  const api = new URL(apiBaseUrl).origin
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    // Inline styles: React style props, Bootstrap/Popper positioning and the TipTap editor's own <style>.
    "style-src 'self' 'unsafe-inline'",
    // data:/blob: for pasted images and Bootstrap's icons; https: for images linked in task descriptions.
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src 'self' ${api}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')

  return {
    name: 'flowtick-csp',
    apply: 'build',
    // Right after <meta charset>, before any script or stylesheet, so it covers all of them.
    transformIndexHtml: (html) => {
      const charset = /<meta charset="[^"]*"\s*\/?>/i
      if (!charset.test(html)) throw new Error('flowtick-csp: <meta charset> not found in index.html')
      const tag = `<meta http-equiv="Content-Security-Policy" content="${policy.replace(/"/g, '&quot;')}" />`
      return html.replace(charset, (m) => `${m}\n    ${tag}`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [react(), contentSecurityPolicy(env.VITE_API_BASE_URL)],
  }
})
