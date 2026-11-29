import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The version shown in the footer comes from VERSION.md, so a release only has to bump that file.
const version = readFileSync(new URL('./VERSION.md', import.meta.url), 'utf8').trim().replace(/^v/i, '');

// The dev server and `vite preview` are local copies: they never get indexed.
const noindex = { 'X-Robots-Tag': 'noindex, nofollow' };

export default defineConfig({
  plugins: [
    react(),
    {
      // Stamps VERSION.md onto the icon links in index.html (?v=...), so a release busts icon caches.
      name: 'snairk-html',
      transformIndexHtml: {
        order: 'pre',
        handler: (html, ctx) => {
          html = html.replaceAll('__APP_VERSION__', version);
          // The pre-renderer adds the robots meta to built pages; the dev server needs its own.
          if (ctx.server) html = html.replace('<!--head:start-->', '<meta name="robots" content="noindex, nofollow" />\n    <!--head:start-->');
          return html;
        },
      },
    },
  ],
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },
  server: { headers: noindex },
  preview: { headers: noindex },
});
